"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, RotateCcw, Trash2, ExternalLink } from "lucide-react";
import { HOME_FAQS } from "@/lib/seo";
import {
  DEFAULT_APPROACH,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  type ApproachCardTheme,
  type ApproachSectionConfig,
  type ApproachVisualKind,
  type EngagementBenefitItem,
  type EngagementBenefitsConfig,
  type FaqIntroConfig,
  type LatestInsightsConfig,
  type ManifestoBadgeTone,
  type ManifestoSectionConfig,
  type TestimonialsSectionConfig,
  type WorkSectionConfig,
  type WorkflowStageConfig,
} from "@/lib/site-defaults";

interface ToggleSwitchProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

function ToggleSwitch({ label, checked, onToggle }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
        checked
          ? "bg-slate-950 text-white border-slate-900"
          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
      }`}
    >
      <span>{label}</span>
      <span
        className={`w-7 h-4 rounded-full p-0.5 transition-colors ${
          checked ? "bg-blue-500" : "bg-slate-300"
        }`}
      >
        <span
          className={`block w-3 h-3 rounded-full bg-white transition-transform ${
            checked ? "translate-x-3" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}

interface EditorCardProps {
  id: string;
  title: string;
  subtitle: string;
  enabled?: boolean;
  onToggleEnabled?: () => void;
  onReset: () => void;
  resetLabel?: string;
  children: React.ReactNode;
}

function EditorCard({
  id,
  title,
  subtitle,
  enabled,
  onToggleEnabled,
  onReset,
  resetLabel ="Reset Section",
  children,
}: EditorCardProps) {
  return (
    <div
      id={id}
      className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {typeof enabled === "boolean" && onToggleEnabled && (
            <ToggleSwitch
              label={enabled ? "Visible on Home" : "Hidden on Home"}
              checked={enabled}
              onToggle={onToggleEnabled}
            />
          )}
          <button
            type="button"
            onClick={onReset}
            className="min-h-[34px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{resetLabel}</span>
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

export type HomeExperienceSectionKey =
  |"manifesto"
  |"approach"
  |"workflow"
  |"work_deck"
  |"engagement"
  |"insights"
  |"faq";

interface HomeExperienceEditorsProps {
  only?: HomeExperienceSectionKey;
  manifesto: ManifestoSectionConfig;
  onChangeManifesto: (u: Partial<ManifestoSectionConfig>) => void;
  onResetManifesto: () => void;

  approach: ApproachSectionConfig;
  onChangeApproach: (u: Partial<ApproachSectionConfig>) => void;
  onResetApproach: () => void;

  workflowStage: WorkflowStageConfig;
  onChangeWorkflowStage: (u: Partial<WorkflowStageConfig>) => void;
  onResetWorkflowStage: () => void;

  workSection: WorkSectionConfig;
  onChangeWorkSection: (u: Partial<WorkSectionConfig>) => void;
  onResetWorkSection: () => void;

  engagementBenefits: EngagementBenefitsConfig;
  onChangeEngagementBenefits: (u: Partial<EngagementBenefitsConfig>) => void;
  onResetEngagementBenefits: () => void;

  latestInsights: LatestInsightsConfig;
  onChangeLatestInsights: (u: Partial<LatestInsightsConfig>) => void;
  onResetLatestInsights: () => void;

  faqIntro: FaqIntroConfig;
  onChangeFaqIntro: (u: Partial<FaqIntroConfig>) => void;
  onResetFaqIntro: () => void;
}

/** Modular CMS editors for Manifesto, Horizontal Approach, 4-Tab Workflow, Engagement Benefits, Insights, and FAQ Intro Card. */
export default function HomeExperienceEditors({
  only,
  manifesto,
  onChangeManifesto,
  onResetManifesto,
  approach,
  onChangeApproach,
  onResetApproach,
  workflowStage,
  onChangeWorkflowStage,
  onResetWorkflowStage,
  workSection,
  onChangeWorkSection,
  onResetWorkSection,
  engagementBenefits,
  onChangeEngagementBenefits,
  onResetEngagementBenefits,
  latestInsights,
  onChangeLatestInsights,
  onResetLatestInsights,
  faqIntro,
  onChangeFaqIntro,
  onResetFaqIntro,
}: HomeExperienceEditorsProps) {
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [activeApproachIdx, setActiveApproachIdx] = useState(0);

  const safeWfIdx = Math.min(activeWorkflowIdx, Math.max(0, workflowStage.tabs.length - 1));
  const currentWfTab = workflowStage.tabs[safeWfIdx] || DEFAULT_WORKFLOW_STAGE.tabs[0];

  const safeApIdx = Math.min(activeApproachIdx, Math.max(0, approach.cards.length - 1));
  const currentApCard = approach.cards[safeApIdx] || DEFAULT_APPROACH.cards[0];

  const show = (key: HomeExperienceSectionKey) => !only || only === key;

  return (
    <div className="space-y-8">
      {/* 1. Scroll-Scrub Manifesto & Benchmarks */}
      {show("manifesto") && <EditorCard
        id="manifesto-customizer"
        title="Scroll-Scrub Manifesto & Benchmarks"
        subtitle="Sticky word-by-word ink reveal, floating tilted badges, and animated 4-column benchmark strip."
        enabled={manifesto.enabled}
        onToggleEnabled={() => onChangeManifesto({ enabled: !manifesto.enabled })}
        onReset={onResetManifesto}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-8 space-y-1.5">
              <label htmlFor="mf-statement" className="text-xs font-semibold text-slate-700">
                Manifesto Statement
              </label>
              <textarea
                id="mf-statement"
                rows={3}
                value={manifesto.statement}
                onChange={(e) => onChangeManifesto({ statement: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 bg-slate-50 focus:bg-white resize-none"
              />
            </div>

            <div className="lg:col-span-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="mf-pin" className="text-slate-700">
                  Scroll Pin Travel
                </label>
                <span className="tabular-nums text-slate-800">{manifesto.pinScrollHeightVh}vh</span>
              </div>
              <input
                id="mf-pin"
                type="range"
                min={110}
                max={240}
                step={5}
                value={manifesto.pinScrollHeightVh}
                onChange={(e) =>
                  onChangeManifesto({ pinScrollHeightVh: parseInt(e.target.value, 10) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                <ToggleSwitch
                  label="Show Floating Badges"
                  checked={manifesto.showBadges}
                  onToggle={() => onChangeManifesto({ showBadges: !manifesto.showBadges })}
                />
                <ToggleSwitch
                  label="Show Benchmark Strip"
                  checked={manifesto.showMetrics}
                  onToggle={() => onChangeManifesto({ showMetrics: !manifesto.showMetrics })}
                />
              </div>
            </div>
          </div>

          {/* Floating Badges Editor */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Floating Tilted Badges ({manifesto.badges.length})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {manifesto.badges.map((b, i) => (
                <div
                  key={b.id || i}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <input
                    type="text"
                    value={b.text}
                    aria-label={`Manifesto Badge ${i + 1} Text`}
                    onChange={(e) => {
                      const next = [...manifesto.badges];
                      next[i] = { ...b, text: e.target.value };
                      onChangeManifesto({ badges: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={b.tone}
                      aria-label={`Manifesto Badge ${i + 1} Tone`}
                      onChange={(e) => {
                        const next = [...manifesto.badges];
                        next[i] = { ...b, tone: e.target.value as ManifestoBadgeTone };
                        onChangeManifesto({ badges: next });
                      }}
                      className="flex-1 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
                    >
                      <option value="cobalt">Cobalt</option>
                      <option value="indigo">Indigo</option>
                      <option value="slate">Slate Dark</option>
                    </select>
                    <input
                      type="number"
                      min={-12}
                      max={12}
                      value={b.rotateDeg}
                      aria-label={`Manifesto Badge ${i + 1} Tilt`}
                      onChange={(e) => {
                        const next = [...manifesto.badges];
                        next[i] = { ...b, rotateDeg: Number(e.target.value) || 0 };
                        onChangeManifesto({ badges: next });
                      }}
                      className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs text-center tabular-nums"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Column Benchmark Metrics Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-slate-700">
                Benchmark Metrics ({manifesto.metrics.length})
              </div>
              {manifesto.metrics.length < 6 && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeManifesto({
                      metrics: [
                        ...manifesto.metrics,
                        { id: `mm-${Date.now()}`, value: "100%", label: "New Benchmark" },
                      ],
                    })
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-blue-600 hover:bg-blue-50 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Metric
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {manifesto.metrics.map((m, i) => (
                <div
                  key={m.id || i}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={m.value}
                      aria-label={`Benchmark ${i + 1} Value`}
                      onChange={(e) => {
                        const next = [...manifesto.metrics];
                        next[i] = { ...m, value: e.target.value };
                        onChangeManifesto({ metrics: next });
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-950"
                    />
                    {manifesto.metrics.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeManifesto({
                            metrics: manifesto.metrics.filter((_, idx) => idx !== i),
                          })
                        }
                        aria-label={`Remove benchmark ${i + 1}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={m.label}
                    aria-label={`Benchmark ${i + 1} Label`}
                    onChange={(e) => {
                      const next = [...manifesto.metrics];
                      next[i] = { ...m, label: e.target.value };
                      onChangeManifesto({ metrics: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </EditorCard>}

      {/* 2. Sticky Horizontal Approach Track */}
      {show("approach") && <EditorCard
        id="approach-customizer"
        title="Sticky Horizontal Approach Track"
        subtitle="Obsidian pinned scroll track with alternating notched Light/Obsidian cards and animated widgets."
        enabled={approach.enabled}
        onToggleEnabled={() => onChangeApproach({ enabled: !approach.enabled })}
        onReset={onResetApproach}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label htmlFor="ap-eyebrow" className="text-xs font-semibold text-slate-700">
                Approach Eyebrow
              </label>
              <input
                id="ap-eyebrow"
                type="text"
                value={approach.eyebrow}
                onChange={(e) => onChangeApproach({ eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-900"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="ap-headline" className="text-xs font-semibold text-slate-700">
                Approach Headline
              </label>
              <input
                id="ap-headline"
                type="text"
                value={approach.headline}
                onChange={(e) => onChangeApproach({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="ap-highlight" className="text-xs font-semibold text-slate-700">
                Cobalt Highlight Phrase
              </label>
              <input
                id="ap-highlight"
                type="text"
                value={approach.gradientHighlight}
                onChange={(e) => onChangeApproach({ gradientHighlight: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-blue-700 font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-8 space-y-1">
              <label htmlFor="ap-subtitle" className="text-xs font-semibold text-slate-700">
                Intro Subtitle
              </label>
              <input
                id="ap-subtitle"
                type="text"
                value={approach.subtitle}
                onChange={(e) => onChangeApproach({ subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700"
              />
            </div>
            <div className="lg:col-span-4 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="ap-travel">Horizontal Scroll Travel</label>
                <span className="tabular-nums">{approach.trackScrollVh}vh</span>
              </div>
              <input
                id="ap-travel"
                type="range"
                min={240}
                max={460}
                step={10}
                value={approach.trackScrollVh}
                onChange={(e) =>
                  onChangeApproach({ trackScrollVh: parseInt(e.target.value, 10) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Card Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {approach.cards.map((card, i) => (
              <button
                key={card.id || i}
                type="button"
                onClick={() => setActiveApproachIdx(i)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  safeApIdx === i
                    ? "bg-slate-950 text-white border-slate-950"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                Card {i + 1}: {card.title.split("").slice(0, 3).join("")}
              </button>
            ))}
          </div>

          {/* Selected Approach Card Details */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-500">Card Title</label>
              <input
                type="text"
                value={currentApCard.title}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, title: e.target.value };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Badge Pill</label>
              <input
                type="text"
                value={currentApCard.badgeText}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, badgeText: e.target.value };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-800"
              />
            </div>
            <div className="space-y-1 sm:col-span-3">
              <label className="text-xs font-semibold text-slate-500">Card Description</label>
              <input
                type="text"
                value={currentApCard.subtitle}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, subtitle: e.target.value };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Metric Readout</label>
              <input
                type="text"
                value={currentApCard.metricValue}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, metricValue: e.target.value };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Card Surface</label>
              <select
                value={currentApCard.theme}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, theme: e.target.value as ApproachCardTheme };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              >
                <option value="light">Light Monolith</option>
                <option value="dark">Obsidian Monolith</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Live Visual Widget</label>
              <select
                value={currentApCard.visualKind}
                onChange={(e) => {
                  const next = [...approach.cards];
                  next[safeApIdx] = { ...currentApCard, visualKind: e.target.value as ApproachVisualKind };
                  onChangeApproach({ cards: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              >
                <option value="timeline">Velocity Curve Timeline</option>
                <option value="repo">Layered PR Stack</option>
                <option value="cursors">Live Engineer Cursors</option>
                <option value="chart">SLA Telemetry Bars</option>
              </select>
            </div>
          </div>
        </div>
      </EditorCard>}

      {/* 3. Engineering & AI Workflow 4-Tab Stage */}
      {show("workflow") && <EditorCard
        id="workflow-customizer"
        title="Engineering & AI Workflow Stage (4-Tab Switcher)"
        subtitle="Dark-to-light backdrop transition with connected 4-phase switcher, tech badges, and UI mockups."
        enabled={workflowStage.enabled}
        onToggleEnabled={() => onChangeWorkflowStage({ enabled: !workflowStage.enabled })}
        onReset={onResetWorkflowStage}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="wf-headline" className="text-xs font-semibold text-slate-700">
                Workflow Stage Headline
              </label>
              <input
                id="wf-headline"
                type="text"
                value={workflowStage.headline}
                onChange={(e) => onChangeWorkflowStage({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="wf-highlight" className="text-xs font-semibold text-slate-700">
                Workflow Cobalt Phrase
              </label>
              <input
                id="wf-highlight"
                type="text"
                value={workflowStage.gradientHighlight}
                onChange={(e) => onChangeWorkflowStage({ gradientHighlight: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-blue-700"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="wf-subtitle" className="text-xs font-semibold text-slate-700">
                Workflow Subtitle
              </label>
              <input
                id="wf-subtitle"
                type="text"
                value={workflowStage.subtitle}
                onChange={(e) => onChangeWorkflowStage({ subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700"
              />
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <label htmlFor="wf-pin">Sticky Pin Scroll Travel</label>
                <span className="tabular-nums">{workflowStage.pinScrollVh ?? 320}vh</span>
              </div>
              <input
                id="wf-pin"
                type="range"
                min={200}
                max={460}
                step={10}
                value={workflowStage.pinScrollVh ?? 320}
                onChange={(e) =>
                  onChangeWorkflowStage({ pinScrollVh: parseInt(e.target.value, 10) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {workflowStage.tabs.map((tab, i) => (
              <button
                key={tab.id || i}
                type="button"
                onClick={() => setActiveWorkflowIdx(i)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  safeWfIdx === i
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                Tab {i + 1}: {tab.tabLabel}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Tab Pill Label</label>
              <input
                type="text"
                value={currentWfTab.tabLabel}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = { ...currentWfTab, tabLabel: e.target.value };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Phase Title</label>
              <input
                type="text"
                value={currentWfTab.title}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = { ...currentWfTab, title: e.target.value };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Tool Badges (comma separated)</label>
              <input
                type="text"
                value={currentWfTab.tools.join(",")}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = {
                    ...currentWfTab,
                    tools: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                  };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1 sm:col-span-3">
              <label className="text-xs font-semibold text-slate-500">Phase Description</label>
              <input
                type="text"
                value={currentWfTab.description}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = { ...currentWfTab, description: e.target.value };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">CTA Label</label>
              <input
                type="text"
                value={currentWfTab.ctaText}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = { ...currentWfTab, ctaText: e.target.value };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold text-slate-500">CTA Route</label>
              <input
                type="text"
                value={currentWfTab.ctaHref}
                onChange={(e) => {
                  const next = [...workflowStage.tabs];
                  next[safeWfIdx] = { ...currentWfTab, ctaHref: e.target.value };
                  onChangeWorkflowStage({ tabs: next });
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
              />
            </div>
          </div>
        </div>
      </EditorCard>}

      {/* 3b. Featured Case Studies 3D Peel Deck */}
      {show("work_deck") && <EditorCard
        id="work-deck-customizer"
        title="Featured Case Studies 3D Peel Deck"
        subtitle="Sticky 3D upward-peel case study deck and header links displayed on homepage."
        enabled={workSection.enabled}
        onToggleEnabled={() => onChangeWorkSection({ enabled: !workSection.enabled })}
        onReset={onResetWorkSection}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="wk-headline" className="text-xs font-semibold text-slate-700">
                Section Headline
              </label>
              <input
                id="wk-headline"
                type="text"
                value={workSection.headline}
                onChange={(e) => onChangeWorkSection({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="wk-highlight" className="text-xs font-semibold text-slate-700">
                Highlight Phrase
              </label>
              <input
                id="wk-highlight"
                type="text"
                value={workSection.gradientHighlight}
                onChange={(e) => onChangeWorkSection({ gradientHighlight: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-blue-700"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <label htmlFor="wk-scroll-vh">Scroll Per Card</label>
                <span className="tabular-nums">{workSection.trackScrollPerCardVh}vh</span>
              </div>
              <input
                id="wk-scroll-vh"
                type="range"
                min={50}
                max={120}
                step={5}
                value={workSection.trackScrollPerCardVh}
                onChange={(e) =>
                  onChangeWorkSection({ trackScrollPerCardVh: parseInt(e.target.value, 10) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="wk-subtitle" className="text-xs font-semibold text-slate-700">
              Section Subtitle
            </label>
            <textarea
              id="wk-subtitle"
              rows={2}
              value={workSection.subtitle}
              onChange={(e) => onChangeWorkSection({ subtitle: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="wk-cta-text" className="text-xs font-semibold text-slate-700">
                Header Pill Label
              </label>
              <input
                id="wk-cta-text"
                type="text"
                value={workSection.ctaText}
                onChange={(e) => onChangeWorkSection({ ctaText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="wk-cta-href" className="text-xs font-semibold text-slate-700">
                Header Pill Link
              </label>
              <input
                id="wk-cta-href"
                type="text"
                value={workSection.ctaHref}
                onChange={(e) => onChangeWorkSection({ ctaHref: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="wk-card-cta" className="text-xs font-semibold text-slate-700">
                Card Button Label
              </label>
              <input
                id="wk-card-cta"
                type="text"
                value={workSection.cardCtaText}
                onChange={(e) => onChangeWorkSection({ cardCtaText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
            <p className="text-xs text-slate-500">
              Cards are sourced from projects marked &ldquo;Featured on Home&rdquo; in Portfolio Projects.
            </p>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>Manage Featured Case Studies</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </EditorCard>}

      {/* 4. Engagement & Retainer Benefits (ReactBits AgentRelay + Center Card Expansion) */}
      {show("engagement") && <EditorCard
        id="engagement-customizer"
        title="Engagement Benefits & AgentRelay Diagram"
        subtitle="ReactBits AgentRelay routing diagram with wire pulse and center full-card expansion on click."
        enabled={engagementBenefits.enabled}
        onToggleEnabled={() =>
          onChangeEngagementBenefits({ enabled: !engagementBenefits.enabled })
        }
        onReset={onResetEngagementBenefits}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <label htmlFor="eb-headline" className="text-xs font-semibold text-slate-700">
                Engagement Headline
              </label>
              <input
                id="eb-headline"
                type="text"
                value={engagementBenefits.headline}
                onChange={(e) => onChangeEngagementBenefits({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="eb-highlight" className="text-xs font-semibold text-slate-700">
                Highlight Phrase
              </label>
              <input
                id="eb-highlight"
                type="text"
                value={engagementBenefits.gradientHighlight}
                onChange={(e) =>
                  onChangeEngagementBenefits({ gradientHighlight: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-blue-700"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="eb-cta" className="text-xs font-semibold text-slate-700">
                CTA Button Label
              </label>
              <input
                id="eb-cta"
                type="text"
                value={engagementBenefits.ctaText}
                onChange={(e) => onChangeEngagementBenefits({ ctaText: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="eb-relay-label" className="text-xs font-semibold text-slate-700">
                Relay Hub Label
              </label>
              <input
                id="eb-relay-label"
                type="text"
                value={engagementBenefits.relayLabel ?? DEFAULT_ENGAGEMENT_BENEFITS.relayLabel ?? "Scale Hub"}
                onChange={(e) => onChangeEngagementBenefits({ relayLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
          </div>

          {/* ReactBits AgentRelay Customize Controls */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Width</span>
                  <span className="font-mono text-slate-900">
                    {engagementBenefits.width ?? 500}px
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Width"
                  min={270}
                  max={500}
                  step={2}
                  value={engagementBenefits.width ?? 500}
                  onChange={(e) => onChangeEngagementBenefits({ width: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Spacing</span>
                  <span className="font-mono text-slate-900">
                    {engagementBenefits.spacing ?? 40}px
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Spacing"
                  min={4}
                  max={40}
                  step={1}
                  value={engagementBenefits.spacing ?? 40}
                  onChange={(e) => onChangeEngagementBenefits({ spacing: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Duration</span>
                  <span className="font-mono text-slate-900">
                    {engagementBenefits.duration ?? 1120}ms
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Duration"
                  min={0}
                  max={2000}
                  step={20}
                  value={engagementBenefits.duration ?? 1120}
                  onChange={(e) => onChangeEngagementBenefits({ duration: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <ToggleSwitch
                label="Show Tasks"
                checked={engagementBenefits.showTasks ?? true}
                onToggle={() =>
                  onChangeEngagementBenefits({ showTasks: !(engagementBenefits.showTasks ?? true) })
                }
              />
              <ToggleSwitch
                label="Colored"
                checked={engagementBenefits.colored ?? true}
                onToggle={() =>
                  onChangeEngagementBenefits({ colored: !(engagementBenefits.colored ?? true) })
                }
              />
              <ToggleSwitch
                label="Disabled"
                checked={Boolean(engagementBenefits.disabled)}
                onToggle={() =>
                  onChangeEngagementBenefits({ disabled: !Boolean(engagementBenefits.disabled) })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {engagementBenefits.items.map((item, i) => (
              <div
                key={item.id || i}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">Card {i + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      aria-label={`Engagement Card ${i + 1} Color`}
                      value={item.color || "#2563eb"}
                      onChange={(e) => {
                        const next = [...engagementBenefits.items];
                        next[i] = { ...item, color: e.target.value };
                        onChangeEngagementBenefits({ items: next });
                      }}
                      className="w-6 h-6 rounded border border-slate-200 bg-white cursor-pointer p-0.5"
                    />
                    <select
                      value={item.icon}
                      aria-label={`Engagement Card ${i + 1} Icon`}
                      onChange={(e) => {
                        const next = [...engagementBenefits.items];
                        next[i] = {
                          ...item,
                          icon: e.target.value as EngagementBenefitItem["icon"],
                        };
                        onChangeEngagementBenefits({ items: next });
                      }}
                      className="px-2 py-1 rounded border border-slate-200 bg-white text-xs"
                    >
                      <option value="calendar">Calendar</option>
                      <option value="bolt">Bolt</option>
                      <option value="shield">Shield</option>
                      <option value="layers">Layers</option>
                    </select>
                  </div>
                </div>
                <input
                  type="text"
                  value={item.title}
                  aria-label={`Engagement Card ${i + 1} Title`}
                  onChange={(e) => {
                    const next = [...engagementBenefits.items];
                    next[i] = { ...item, title: e.target.value };
                    onChangeEngagementBenefits({ items: next });
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                />
                <input
                  type="text"
                  value={item.task || ""}
                  placeholder="Short relay subtitle"
                  aria-label={`Engagement Card ${i + 1} Task`}
                  onChange={(e) => {
                    const next = [...engagementBenefits.items];
                    next[i] = { ...item, task: e.target.value };
                    onChangeEngagementBenefits({ items: next });
                  }}
                  className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs text-slate-600"
                />
                <textarea
                  rows={2}
                  value={item.description}
                  aria-label={`Engagement Card ${i + 1} Full Description`}
                  onChange={(e) => {
                    const next = [...engagementBenefits.items];
                    next[i] = { ...item, description: e.target.value };
                    onChangeEngagementBenefits({ items: next });
                  }}
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      </EditorCard>}

      {/* 5. Latest Insights Strip & FAQ Intro Card */}
      {(show("insights") || show("faq")) && (
      <div className={only ? "space-y-8" : "grid grid-cols-1 lg:grid-cols-2 gap-8"}>
        {show("insights") && <EditorCard
          id="insights-customizer"
          title="Latest Insights Blog Strip"
          subtitle="Surfaces published engineering articles automatically on homepage."
          enabled={latestInsights.enabled}
          onToggleEnabled={() => onChangeLatestInsights({ enabled: !latestInsights.enabled })}
          onReset={onResetLatestInsights}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="ins-headline" className="text-xs font-semibold text-slate-700">
                  Insights Headline
                </label>
                <input
                  id="ins-headline"
                  type="text"
                  value={latestInsights.headline}
                  onChange={(e) => onChangeLatestInsights({ headline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ins-highlight" className="text-xs font-semibold text-slate-700">
                  Highlight Phrase
                </label>
                <input
                  id="ins-highlight"
                  type="text"
                  value={latestInsights.gradientHighlight}
                  onChange={(e) =>
                    onChangeLatestInsights({ gradientHighlight: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-blue-700"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="ins-cta" className="text-xs font-semibold text-slate-700">
                  View All Label
                </label>
                <input
                  id="ins-cta"
                  type="text"
                  value={latestInsights.ctaText}
                  onChange={(e) => onChangeLatestInsights({ ctaText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ins-count" className="text-xs font-semibold text-slate-700">
                  Articles Shown
                </label>
                <select
                  id="ins-count"
                  value={latestInsights.maxCount}
                  onChange={(e) =>
                    onChangeLatestInsights({ maxCount: parseInt(e.target.value, 10) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                >
                  <option value={3}>3 Articles (1 Row)</option>
                  <option value={6}>6 Articles (2 Rows)</option>
                </select>
              </div>
            </div>
            <div className="pt-1">
              <Link
                href="/admin/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <span>Open Blog &amp; Articles Studio</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </EditorCard>}

        {show("faq") && <EditorCard
          id="faq-intro-customizer"
          title="FAQ Header, Intro Card & Questions"
          subtitle="Toggle the entire FAQ section, customize the sticky intro card, and edit homepage Q&A items."
          enabled={faqIntro.enabled !== false}
          onToggleEnabled={() => onChangeFaqIntro({ enabled: faqIntro.enabled === false })}
          onReset={onResetFaqIntro}
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="fq-headline" className="text-xs font-semibold text-slate-700">
                FAQ Headline
              </label>
              <input
                id="fq-headline"
                type="text"
                value={faqIntro.headline}
                onChange={(e) => onChangeFaqIntro({ headline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="fq-subtitle" className="text-xs font-semibold text-slate-700">
                FAQ Subtitle
              </label>
              <input
                id="fq-subtitle"
                type="text"
                value={faqIntro.subtitle}
                onChange={(e) => onChangeFaqIntro({ subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-semibold text-slate-800">Intro Call Booking Card</span>
              <ToggleSwitch
                label={faqIntro.showIntroCard ? "Card shown" : "Card hidden"}
                checked={faqIntro.showIntroCard}
                onToggle={() => onChangeFaqIntro({ showIntroCard: !faqIntro.showIntroCard })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="fq-title" className="text-xs font-semibold text-slate-700">
                  Card Title
                </label>
                <input
                  id="fq-title"
                  type="text"
                  value={faqIntro.cardTitle}
                  onChange={(e) => onChangeFaqIntro({ cardTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="fq-href" className="text-xs font-semibold text-slate-700">
                  Card Route
                </label>
                <input
                  id="fq-href"
                  type="text"
                  value={faqIntro.ctaHref}
                  onChange={(e) => onChangeFaqIntro({ ctaHref: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="fq-role" className="text-xs font-semibold text-slate-700">
                Role Sub-label
              </label>
              <input
                id="fq-role"
                type="text"
                value={faqIntro.cardRole}
                onChange={(e) => onChangeFaqIntro({ cardRole: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            {/* Homepage FAQ Questions CRUD */}
            {(() => {
              const faqItems = (faqIntro.items ?? HOME_FAQS).map((f, i) => ({
                id: f.id || `hfaq-${i + 1}`,
                q: f.q,
                a: f.a,
              }));
              return (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      Homepage FAQ Items ({faqItems.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeFaqIntro({
                          items: [
                            ...faqItems,
                            {
                              id: `hfaq-${Date.now()}`,
                              q: "New question",
                              a: "Write a clear, direct answer.",
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-950 text-white text-xs font-semibold cursor-pointer hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add FAQ
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {faqItems.map((item, idx) => (
                      <div key={item.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.q}
                            onChange={(e) => {
                              const next = [...faqItems];
                              next[idx] = { ...next[idx], q: e.target.value };
                              onChangeFaqIntro({ items: next });
                            }}
                            placeholder="Question"
                            className="flex-1 min-h-[34px] px-2.5 py-1 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-900"
                          />
                          <button
                            type="button"
                            title="Remove FAQ"
                            onClick={() => {
                              onChangeFaqIntro({
                                items: faqItems.filter((_, i) => i !== idx),
                              });
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.a}
                          onChange={(e) => {
                            const next = [...faqItems];
                            next[idx] = { ...next[idx], a: e.target.value };
                            onChangeFaqIntro({ items: next });
                          }}
                          placeholder="Answer"
                          className="w-full p-2 rounded-md border border-slate-200 bg-white text-xs text-slate-700 leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </EditorCard>}
      </div>
      )}
    </div>
  );
}

export interface TestimonialsHeaderEditorProps {
  config: TestimonialsSectionConfig;
  onChange: (u: Partial<TestimonialsSectionConfig>) => void;
  onReset: () => void;
}

/** Compact slider/header bar injected at top of the existing Client Testimonials CMS card. */
export function TestimonialsSectionSettings({
  config,
  onChange,
  onReset,
}: TestimonialsHeaderEditorProps) {
  return (
    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-semibold text-slate-700">
          Testimonials Carousel Display Settings
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleSwitch
            label={config.enabled ? "Visible on Home" : "Hidden on Home"}
            checked={config.enabled}
            onToggle={() => onChange({ enabled: !config.enabled })}
          />
          <ToggleSwitch
            label="Autoplay"
            checked={config.autoplay}
            onToggle={() => onChange({ autoplay: !config.autoplay })}
          />
          <button
            type="button"
            onClick={onReset}
            className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="space-y-1 sm:col-span-2">
          <label htmlFor="ts-headline" className="text-xs font-semibold text-slate-700">
            Section Headline
          </label>
          <input
            id="ts-headline"
            type="text"
            value={config.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="ts-highlight" className="text-xs font-semibold text-slate-700">
            Highlight Phrase
          </label>
          <input
            id="ts-highlight"
            type="text"
            value={config.gradientHighlight}
            onChange={(e) => onChange({ gradientHighlight: e.target.value })}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-blue-700"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-slate-700">
            <label htmlFor="ts-interval">Interval</label>
            <span className="tabular-nums">{config.autoplayIntervalSec}s</span>
          </div>
          <input
            id="ts-interval"
            type="range"
            min={3}
            max={15}
            step={1}
            value={config.autoplayIntervalSec}
            onChange={(e) => onChange({ autoplayIntervalSec: parseInt(e.target.value, 10) })}
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      </div>

      {config.headline === DEFAULT_TESTIMONIALS_SECTION.headline && (
        <p className="text-xs text-slate-500">
          Each testimonial card below supports star ratings and 2 KPI outcome readouts shown in the homepage spotlight slider.
        </p>
      )}
    </div>
  );
}
