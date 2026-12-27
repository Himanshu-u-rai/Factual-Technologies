'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import {
  bumpPolicyVersion,
  type DataPurposeItem,
  type LegalComplianceContent,
} from "@/lib/legal";
import { useSiteContent } from "@/lib/site-store";

interface ConsentLogStats {
  total: number;
  acceptAll: number;
  essentialOnly: number;
  custom: number;
  withdrawn: number;
  formInquiry: number;
}

interface ConsentLogEntry {
  id: string;
  policyVersion: string;
  decision: string;
  essentialConsent: boolean;
  analyticsConsent: boolean;
  policyAccepted: boolean;
  source: string;
  createdAt: string;
}

interface LegalComplianceEditorProps {
  onNotify: (msg: string) => void;
}

export default function LegalComplianceEditor({ onNotify }: LegalComplianceEditorProps) {
  const { content, updateLegal } = useSiteContent();
  const legal: LegalComplianceContent = content.legal;

  const [stats, setStats] = useState<ConsentLogStats | null>(null);
  const [logs, setLogs] = useState<ConsentLogEntry[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [logsError, setLogsError] = useState<string | null>(null);

  const fetchConsentLogs = async (): Promise<{
    stats: ConsentLogStats | null;
    logs: ConsentLogEntry[];
  }> => {
    const res = await fetch("/api/admin/consent-logs", {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      stats?: ConsentLogStats;
      logs?: ConsentLogEntry[];
    };
    return {
      stats: data.stats || null,
      logs: Array.isArray(data.logs) ? data.logs : [],
    };
  };

  const handleRefreshAudit = async () => {
    setLoadingLogs(true);
    setLogsError(null);
    try {
      const result = await fetchConsentLogs();
      setStats(result.stats);
      setLogs(result.logs);
    } catch {
      setLogsError("Unable to load consent audit records right now.");
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    let active = true;
    void fetchConsentLogs()
      .then((result) => {
        if (!active) return;
        setStats(result.stats);
        setLogs(result.logs);
        setLogsError(null);
      })
      .catch(() => {
        if (!active) return;
        setLogsError("Unable to load consent audit records right now.");
      })
      .finally(() => {
        if (active) setLoadingLogs(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleBumpVersion = () => {
    const nextVersion = bumpPolicyVersion(legal.policyVersion);
    const today = new Date().toISOString().slice(0, 10);
    updateLegal(
      { policyVersion: nextVersion, lastUpdated: today },
      { immediate: true, reason: `Bumped DPDP policy version to ${nextVersion}` }
    );
    onNotify(`Policy version bumped to v${nextVersion}. Visitors will be prompted again.`);
  };

  const handlePurposeChange = (id: string, updates: Partial<DataPurposeItem>) => {
    const updated = legal.dataPurposes.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    updateLegal({ dataPurposes: updated });
  };

  const handleAddPurpose = () => {
    const newItem: DataPurposeItem = {
      id: `dp-${Date.now()}`,
      category: "New Processing Category",
      dataCollected: "Specify exact data fields collected",
      purpose: "Specify exact lawful purpose",
      retention: "Specify retention window",
      legalBasis: "Informed Consent",
    };
    updateLegal({ dataPurposes: [...legal.dataPurposes, newItem] });
    onNotify("Added itemized data processing row.");
  };

  const handleDeletePurpose = (id: string) => {
    updateLegal({
      dataPurposes: legal.dataPurposes.filter((item) => item.id !== id),
    });
    onNotify("Removed itemized data row.");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* 1. DPDP Consent Proof & Live Metrics */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-950">
                DPDP Consent Proof &amp; Acceptance Audit Log
              </h2>
              <p className="text-xs text-slate-500">
                Versioned, immutable visitor acceptance &amp; withdrawal events recorded without storing visitor PII.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRefreshAudit()}
            disabled={loadingLogs}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingLogs ? "animate-spin" : ""}`} />
            <span>Refresh Log</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { label: "Total Events", value: stats?.total ?? 0, tone: "text-slate-950" },
            { label: "Accepted All", value: stats?.acceptAll ?? 0, tone: "text-emerald-700" },
            { label: "Essential Only", value: stats?.essentialOnly ?? 0, tone: "text-blue-700" },
            { label: "Form Consents", value: stats?.formInquiry ?? 0, tone: "text-indigo-700" },
            { label: "Withdrawn", value: stats?.withdrawn ?? 0, tone: "text-rose-700" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3.5"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {stat.label}
              </div>
              <div className={`mt-1 text-2xl font-display font-bold ${stat.tone}`}>
                {loadingLogs && !stats ? "—" : stat.value}
              </div>
            </div>
          ))}
        </div>

        {logsError && (
          <p className="text-xs text-rose-600 font-medium">{logsError}</p>
        )}

        <div className="border border-slate-200/80 rounded-xl overflow-hidden">
          <div className="overflow-x-auto max-h-64 overflow-y-auto custom-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                  <th className="py-2.5 px-4 font-semibold">Version</th>
                  <th className="py-2.5 px-4 font-semibold">Decision</th>
                  <th className="py-2.5 px-4 font-semibold">Analytics Opt-In</th>
                  <th className="py-2.5 px-4 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                      {loadingLogs ? "Loading consent records..." : "No visitor consent events logged yet."}
                    </td>
                  </tr>
                ) : (
                  logs.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-4 font-mono whitespace-nowrap">
                        {new Date(row.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 font-mono">v{row.policyVersion}</td>
                      <td className="py-2.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full font-semibold capitalize ${
                            row.decision === "withdrawn"
                              ? "bg-rose-50 text-rose-700"
                              : row.decision === "accept_all" || row.decision === "form_inquiry"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {row.decision.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono">
                        {row.analyticsConsent ? "Granted" : "Off"}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{row.source}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 2. Consent Notice Controls & Version Management */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-slate-950">
                Consent Banner &amp; Intake Enforcement
              </h2>
              <p className="text-xs text-slate-500">
                Control public DPDP consent notice visibility, version re-prompting, and contact form consent checkbox.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>/privacy</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>/terms</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => {
              const next = !legal.bannerEnabled;
              updateLegal({ bannerEnabled: next });
              onNotify(`Consent notice banner ${next ? "enabled" : "disabled"}.`);
            }}
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-left cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-slate-950">Public Consent Notice Banner</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Shows DPDP Accept All / Essential Only / Preferences notice to visitors.
              </div>
            </div>
            <span
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                legal.bannerEnabled ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              {legal.bannerEnabled ? "Active" : "Disabled"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !legal.requireFormConsent;
              updateLegal({ requireFormConsent: next });
              onNotify(`Mandatory contact form consent ${next ? "enabled" : "disabled"}.`);
            }}
            className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 text-left cursor-pointer"
          >
            <div>
              <div className="text-sm font-bold text-slate-950">Mandatory Form Consent Checkbox</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Enforces unchecked DPDP acceptance on /contact and POST /api/inquiries.
              </div>
            </div>
            <span
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold ${
                legal.requireFormConsent ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"
              }`}
            >
              {legal.requireFormConsent ? "Enforced" : "Optional"}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Policy Version</label>
            <input
              type="text"
              value={legal.policyVersion}
              onChange={(e) => updateLegal({ policyVersion: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-mono text-slate-900"
              placeholder="2026.1"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Last Updated Date</label>
            <input
              type="text"
              value={legal.lastUpdated}
              onChange={(e) => updateLegal({ lastUpdated: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-mono text-slate-900"
              placeholder="2026-12-16"
            />
          </div>
          <button
            type="button"
            onClick={handleBumpVersion}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-slate-950 text-white hover:bg-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Bump Version &amp; Re-Prompt Visitors</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 uppercase">Banner Headline</label>
            <input
              type="text"
              value={legal.bannerTitle}
              onChange={(e) => updateLegal({ bannerTitle: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 uppercase">Banner Plain Notice Copy</label>
            <textarea
              rows={2}
              value={legal.bannerDescription}
              onChange={(e) => updateLegal({ bannerDescription: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Accept Button Label</label>
            <input
              type="text"
              value={legal.acceptAllLabel}
              onChange={(e) => updateLegal({ acceptAllLabel: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Essential Only Button Label</label>
            <input
              type="text"
              value={legal.essentialOnlyLabel}
              onChange={(e) => updateLegal({ essentialOnlyLabel: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 uppercase">Contact Form Consent Checkbox Label</label>
            <input
              type="text"
              value={legal.formConsentLabel}
              onChange={(e) => updateLegal({ formConsentLabel: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* 3. DPDP Grievance Officer & Jurisdiction */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-950">
            Data Fiduciary &amp; Grievance Officer Details
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Required contact metadata displayed on /privacy, consent preferences, and /terms.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Legal Entity Name</label>
            <input
              type="text"
              value={legal.entityName}
              onChange={(e) => updateLegal({ entityName: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Governing Jurisdiction</label>
            <input
              type="text"
              value={legal.jurisdiction}
              onChange={(e) => updateLegal({ jurisdiction: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Grievance Officer Name</label>
            <input
              type="text"
              value={legal.grievanceOfficerName}
              onChange={(e) => updateLegal({ grievanceOfficerName: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Officer Designation</label>
            <input
              type="text"
              value={legal.grievanceOfficerRole}
              onChange={(e) => updateLegal({ grievanceOfficerRole: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Grievance Email</label>
            <input
              type="email"
              value={legal.grievanceEmail}
              onChange={(e) => updateLegal({ grievanceEmail: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 uppercase">Registered Address</label>
            <input
              type="text"
              value={legal.grievanceAddress}
              onChange={(e) => updateLegal({ grievanceAddress: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 uppercase">Resolution SLA</label>
            <input
              type="text"
              value={legal.grievanceSla}
              onChange={(e) => updateLegal({ grievanceSla: e.target.value })}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* 4. Itemized Personal Data Schedule */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-950">
              Itemized Data Processing Schedule ({legal.dataPurposes.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Displayed in structured table format on /privacy per DPDP Rule 3 notice requirements.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddPurpose}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Data Row</span>
          </button>
        </div>

        <div className="space-y-4">
          {legal.dataPurposes.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 space-y-3 relative"
            >
              <button
                type="button"
                onClick={() => handleDeletePurpose(item.id)}
                title="Remove row"
                className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 p-1 rounded cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-8">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Category</label>
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => handlePurposeChange(item.id, { category: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-900 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Legal Basis</label>
                  <input
                    type="text"
                    value={item.legalBasis}
                    onChange={(e) => handlePurposeChange(item.id, { legalBasis: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-sm text-slate-800 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Data Collected</label>
                  <input
                    type="text"
                    value={item.dataCollected}
                    onChange={(e) => handlePurposeChange(item.id, { dataCollected: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Retention</label>
                  <input
                    type="text"
                    value={item.retention}
                    onChange={(e) => handlePurposeChange(item.id, { retention: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">Specific Purpose</label>
                  <input
                    type="text"
                    value={item.purpose}
                    onChange={(e) => handlePurposeChange(item.id, { purpose: e.target.value })}
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Privacy Policy & Terms Markdown Content */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-950">
            Policy &amp; Terms Document Text (Markdown)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edits publish cleanly to /privacy and /terms. Bump the policy version above whenever material terms change.
          </p>
        </div>

        <div className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              Privacy Notice Body (/privacy)
            </label>
            <textarea
              rows={12}
              value={legal.privacyPolicyMarkdown}
              onChange={(e) => updateLegal({ privacyPolicyMarkdown: e.target.value })}
              className="w-full p-3 rounded-xl border border-slate-200 font-mono text-xs text-slate-900 leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase">
              Terms of Service Body (/terms)
            </label>
            <textarea
              rows={12}
              value={legal.termsMarkdown}
              onChange={(e) => updateLegal({ termsMarkdown: e.target.value })}
              className="w-full p-3 rounded-xl border border-slate-200 font-mono text-xs text-slate-900 leading-relaxed"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
