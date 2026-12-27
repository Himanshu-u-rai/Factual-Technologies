'use client';

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import {
  PiShieldCheckDuotone as ShieldCheck,
  PiSlidersHorizontalDuotone as SlidersHorizontal,
} from "react-icons/pi";
import { EASE_ARCHITECTURAL } from "@/components/motion-primitives";
import { useSiteContent } from "@/lib/site-store";
import {
  CONSENT_CHANGED_EVENT,
  CONSENT_STORAGE_KEY,
  OPEN_CONSENT_PREFS_EVENT,
  readStoredConsent,
  writeStoredConsent,
  type ConsentDecision,
  type StoredConsentRecord,
} from "@/lib/legal";

let cachedRawConsent: string | null = "__uninit__";
let cachedSnapshot: StoredConsentRecord | null = null;

function getClientConsentSnapshot(): StoredConsentRecord | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRawConsent) {
    cachedRawConsent = raw;
    cachedSnapshot = readStoredConsent();
  }
  return cachedSnapshot;
}

const SERVER_SENTINEL = "__ssr__";
function getServerConsentSnapshot(): StoredConsentRecord | typeof SERVER_SENTINEL {
  return SERVER_SENTINEL;
}

function subscribeConsentStorage(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => listener();
  window.addEventListener("storage", onChange);
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  };
}

function sendConsentAuditEvent(payload: {
  policyVersion: string;
  decision: Exclude<ConsentDecision, "form_inquiry">;
  essentialConsent: boolean;
  analyticsConsent: boolean;
  policyAccepted: boolean;
  source: string;
}): void {
  void fetch("/api/consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {
    // Non-blocking audit log: client consent choice already saved locally
  });
}

/**
 * DPDP Act / Rules compliant Consent & Policy Acceptance Notice + 1-click Preference Drawer.
 * Zero pre-checked optional boxes, equal choice buttons, versioned re-prompting, and instant withdrawal.
 */
export default function ConsentBanner() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const legal = content.legal;

  const stored = useSyncExternalStore(
    subscribeConsentStorage,
    getClientConsentSnapshot,
    getServerConsentSnapshot
  );

  const [manualOpen, setManualOpen] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleOpen = () => {
      const current = readStoredConsent();
      setAnalyticsDraft(
        Boolean(current && current.version === legal.policyVersion && current.analytics && current.decision !== "withdrawn")
      );
      setShowPreferences(true);
      setManualOpen(true);
    };
    window.addEventListener(OPEN_CONSENT_PREFS_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_CONSENT_PREFS_EVENT, handleOpen);
  }, [legal.policyVersion]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  if (stored === SERVER_SENTINEL) {
    return null;
  }

  const hasCurrentDecision = Boolean(
    stored && stored.version === legal.policyVersion && stored.decision !== "withdrawn"
  );

  const shouldRender = manualOpen || (legal.bannerEnabled !== false && !hasCurrentDecision);

  const submitChoice = (
    decision: Exclude<ConsentDecision, "form_inquiry">,
    analyticsConsent: boolean,
    source: string
  ) => {
    const policyAccepted = decision !== "withdrawn";
    const record: StoredConsentRecord = {
      version: legal.policyVersion,
      decision,
      essential: true,
      analytics: analyticsConsent,
      policyAccepted,
      updatedAt: new Date().toISOString(),
    };
    writeStoredConsent(record);
    sendConsentAuditEvent({
      policyVersion: legal.policyVersion,
      decision,
      essentialConsent: true,
      analyticsConsent,
      policyAccepted,
      source,
    });
    setManualOpen(false);
    setShowPreferences(false);
  };

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.aside
          key="dpdp-consent-banner"
          role="dialog"
          aria-modal="false"
          aria-label="Privacy Notice and Consent"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ duration: 0.34, ease: EASE_ARCHITECTURAL }}
          className="fixed bottom-40 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-24 sm:w-[416px] max-h-[calc(100dvh-11rem)] sm:max-h-[calc(100dvh-7.5rem)] overflow-y-auto z-[55] rounded-2xl bg-white text-slate-950 border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.14)] p-5 sm:p-6"
        >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base font-semibold text-slate-950 tracking-tight leading-snug">
                {legal.bannerTitle}
              </h2>
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200/70">
                v{legal.policyVersion}
              </span>
            </div>
          </div>
        </div>

        {hasCurrentDecision && manualOpen && (
          <button
            type="button"
            onClick={() => {
              setManualOpen(false);
              setShowPreferences(false);
            }}
            aria-label="Close consent preferences"
            className="min-w-[36px] min-h-[36px] rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="mt-3 text-sm text-slate-700 leading-relaxed [text-wrap:pretty]">
        {legal.bannerDescription}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-medium text-slate-800">
        <Link
          href="/privacy"
          className="underline underline-offset-4 decoration-slate-300 hover:text-slate-950 hover:decoration-slate-950 transition-colors"
        >
          Privacy Notice
        </Link>
        <Link
          href="/terms"
          className="underline underline-offset-4 decoration-slate-300 hover:text-slate-950 hover:decoration-slate-950 transition-colors"
        >
          Terms of Service
        </Link>
        <button
          type="button"
          onClick={() => {
            setShowPreferences((prev) => !prev);
            if (!showPreferences && stored && stored.version === legal.policyVersion) {
              setAnalyticsDraft(stored.analytics && stored.decision !== "withdrawn");
            }
          }}
          className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-950 underline underline-offset-4 decoration-slate-300 transition-colors cursor-pointer"
          aria-expanded={showPreferences}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Preferences</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showPreferences ? "rotate-180" : "rotate-0"
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showPreferences && (
          <motion.div
            key="consent-preferences-drawer"
            initial={{ height: 0, opacity: 0, y: -4 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -4 }}
            transition={{ duration: 0.34, ease: EASE_ARCHITECTURAL }}
            className="overflow-hidden"
          >
            <div className="mt-4 pt-4 border-t border-slate-200/80 space-y-3">
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Essential Security &amp; Consent</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                    Stores your privacy preference and keeps security checks intact. Always active.
                  </p>
                </div>
                <span className="shrink-0 text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                  Required
                </span>
              </div>

              <label className="rounded-xl bg-white border border-slate-200 hover:border-slate-300 p-3.5 flex items-start justify-between gap-3 cursor-pointer transition-colors">
                <div>
                  <p className="text-sm font-semibold text-slate-900">First-Party Route Analytics</p>
                  <p className="text-xs text-slate-600 mt-0.5 leading-snug">
                    Optional aggregate page views &amp; search/AI referrers (zero cookies, zero IP storage).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={analyticsDraft}
                  onChange={(e) => setAnalyticsDraft(e.target.checked)}
                  aria-label="Enable optional first-party route analytics"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-slate-950 focus:ring-slate-950 cursor-pointer shrink-0"
                />
              </label>

              <p className="text-xs text-slate-600 leading-snug">
                Grievance contact:{" "}
                <a
                  href={`mailto:${legal.grievanceEmail}`}
                  className="underline underline-offset-2 text-slate-800 hover:text-slate-950"
                >
                  {legal.grievanceEmail}
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {showPreferences ? (
          <>
            {hasCurrentDecision && (
              <button
                type="button"
                onClick={() => submitChoice("withdrawn", false, "preferences")}
                className="min-h-[42px] px-4 py-2 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-sm transition-colors cursor-pointer sm:flex-1"
              >
                Withdraw Consent
              </button>
            )}
            <button
              type="button"
              onClick={() => submitChoice("custom", analyticsDraft, "preferences")}
              className="min-h-[42px] px-4 py-2 rounded-full bg-slate-950 text-white hover:bg-slate-800 font-semibold text-sm transition-colors cursor-pointer sm:flex-1"
            >
              Save Preferences
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => submitChoice("essential_only", false, "banner")}
              className="min-h-[42px] px-4 py-2 rounded-full border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 font-semibold text-sm transition-colors cursor-pointer sm:flex-1"
            >
              {legal.essentialOnlyLabel}
            </button>
            <button
              type="button"
              onClick={() => submitChoice("accept_all", true, "banner")}
              className="min-h-[42px] px-4 py-2 rounded-full bg-slate-950 text-white hover:bg-slate-800 font-semibold text-sm transition-colors cursor-pointer sm:flex-1"
            >
              {legal.acceptAllLabel}
            </button>
          </>
        )}
      </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
