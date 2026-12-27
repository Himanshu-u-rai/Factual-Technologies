"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Sparkles,
} from "lucide-react";
import {
  PiCheckCircleDuotone as CheckCircle2,
  PiCodeDuotone as Code2,
  PiCompassDuotone as Compass,
  PiGaugeDuotone as Gauge,
  PiGitBranchDuotone as GitBranch,
  PiStackDuotone as Layers,
  PiTerminalWindowDuotone as Terminal,
} from "react-icons/pi";
import {
  AnthropicBrandIcon,
  ClaudeBrandIcon,
  CursorBrandIcon,
  FigmaBrandIcon,
  GeminiBrandIcon,
  GithubCopilotBrandIcon,
  HuggingFaceBrandIcon,
  LangChainBrandIcon,
  PerplexityBrandIcon,
  ShadcnUiBrandIcon,
  SupabaseBrandIcon,
  VercelBrandIcon,
} from "@/components/ui/BrandLogos";
import { EASE_ARCHITECTURAL, KineticHeading } from "@/components/motion-primitives";
import Button from "@/components/ui/Button";
import { OpenAIIcon, allTechs } from "@/components/ui/TechIcons";
import {
  DEFAULT_WORKFLOW_STAGE,
  type WorkflowStageConfig,
  type WorkflowTabItem,
} from "@/lib/site-defaults";

interface WorkflowStageProps {
  config?: WorkflowStageConfig;
}

interface ToolIconEntry {
  accent?: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const TAB_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  compass: Compass,
  layers: Layers,
  code: Code2,
  gauge: Gauge,
};

const WORKFLOW_BRAND_ICONS: Array<[string, ToolIconEntry]> = [
  ["claude", { accent: "#0f172a", Icon: ClaudeBrandIcon }],
  ["claude code", { accent: "#0f172a", Icon: ClaudeBrandIcon }],
  ["anthropic", { accent: "#0f172a", Icon: AnthropicBrandIcon }],
  ["openai", { accent: "#0f172a", Icon: OpenAIIcon }],
  ["chatgpt", { accent: "#0f172a", Icon: OpenAIIcon }],
  ["gemini", { accent: "#2563eb", Icon: GeminiBrandIcon }],
  ["google gemini", { accent: "#2563eb", Icon: GeminiBrandIcon }],
  ["perplexity", { accent: "#334155", Icon: PerplexityBrandIcon }],
  ["cursor", { accent: "#0f172a", Icon: CursorBrandIcon }],
  ["github copilot", { accent: "#1e293b", Icon: GithubCopilotBrandIcon }],
  ["figma", { accent: "#334155", Icon: FigmaBrandIcon }],
  ["supabase", { accent: "#334155", Icon: SupabaseBrandIcon }],
  ["shadcn / ui", { accent: "#0f172a", Icon: ShadcnUiBrandIcon }],
  ["shadcn/ui", { accent: "#0f172a", Icon: ShadcnUiBrandIcon }],
  ["shadcn ui", { accent: "#0f172a", Icon: ShadcnUiBrandIcon }],
  ["vercel", { accent: "#0f172a", Icon: VercelBrandIcon }],
  ["langchain", { accent: "#1e293b", Icon: LangChainBrandIcon }],
  ["hugging face", { accent: "#334155", Icon: HuggingFaceBrandIcon }],
  ["huggingface", { accent: "#334155", Icon: HuggingFaceBrandIcon }],
];

const TOOL_ICON_MAP = new Map<string, ToolIconEntry>([
  ...allTechs.map((t): [string, ToolIconEntry] => [t.name.toLowerCase(), t]),
  ...WORKFLOW_BRAND_ICONS,
]);

function WorkflowToolBadge({ label }: { label: string }) {
  const normalized = label.trim().toLowerCase().replace(/\s+/g, " ");
  const matched = TOOL_ICON_MAP.get(normalized);
  const Icon = matched?.Icon;
  return (
    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-slate-800 shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
      {Icon ? (
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center shrink-0"
          style={matched?.accent ? { color: matched.accent } : undefined}
        >
          <Icon className="w-3.5 h-3.5 shrink-0" />
        </span>
      ) : (
        <Sparkles className="w-3 h-3 text-blue-600 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}

/**
 * Spatial multi-artifact product mockups tailored for each engineering phase,
 * modeled cleanly after Orbix's overlapping UI studio canvas.
 */
function WorkflowVisualStage({
  tab,
  phaseIdx,
  reducedMotion,
}: {
  tab: WorkflowTabItem;
  phaseIdx: number;
  reducedMotion: boolean;
}) {
  const [cardA, cardB, cardC] = tab.cards;

  return (
    <div
      className="relative rounded-[20px] sm:rounded-[22px] p-3.5 sm:p-6 min-h-0 lg:min-h-[360px] xl:min-h-[380px] overflow-hidden flex flex-col justify-between gap-2.5 sm:gap-4 border border-blue-200/70 bg-[#eef4ff]"
      aria-hidden="true"
    >
      {/* Subtle architectural coordinate dot matrix */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(37, 99, 235, 0.16) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* PHASE 0 — DISCOVER: Trace Waterfall + Schema Graph + Verified Signoff */}
      {phaseIdx === 0 && (
        <div className="relative z-10 flex-1 lg:h-[336px] xl:h-[352px] flex flex-col justify-between lg:block">
          {/* Card A — Top-left Waterfall Latency Probe */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, x: -6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_ARCHITECTURAL }}
            className="lg:absolute lg:top-2 lg:left-2 lg:w-[50%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.22)] z-20"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-3">
              <span>{cardA?.label || "Domain Boundaries"}</span>
              <span className="text-blue-600 font-mono text-[11px]">{cardA?.status || "Ready"}</span>
            </div>
            <div className="space-y-2">
              {[
                { name: "Edge Auth", ms: "11ms", w: "22%", bar: "bg-blue-600" },
                { name: "SQL Join", ms: "248ms", w: "86%", bar: "bg-slate-400" },
                { name: "Vector Index", ms: "19ms", w: "34%", bar: "bg-blue-500" },
              ].map((row) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-600">
                    <span>{row.name}</span>
                    <span>{row.ms}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${row.bar}`} style={{ width: row.w }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card B — Right Architecture Node Topology */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, x: 6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: EASE_ARCHITECTURAL }}
            className="mt-3 lg:mt-0 lg:absolute lg:top-6 lg:right-2 lg:w-[54%] rounded-2xl bg-slate-950 text-white border border-slate-800 p-5 shadow-[0_24px_50px_-20px_rgba(2,6,23,0.45)] z-10"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-4">
              <span>System audit map</span>
              <span className="text-blue-400">{cardB?.value || "6 Mapped"}</span>
            </div>
            <div className="space-y-2.5">
              {["01 · API Gateway", "02 · Multi-Tenant PostgreSQL", "03 · Scoped Vector Store"].map(
                (node, idx) => (
                  <div
                    key={node}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium"
                  >
                    <span className="truncate">{node}</span>
                    <span className="text-[11px] font-mono text-blue-300">
                      {idx === 1 ? cardB?.status || "Verified" : "Typed"}
                    </span>
                  </div>
                )
              )}
            </div>
          </motion.div>

          {/* Card C — Overlapping Bottom Checklist */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: EASE_ARCHITECTURAL }}
            className="mt-2.5 lg:mt-0 lg:absolute lg:bottom-2 lg:left-10 lg:w-[62%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_20px_46px_-22px_rgba(15,23,42,0.28)] z-30 hidden lg:flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-mono tracking-[0.01em] text-slate-500">
                {cardC?.label || "Delivery Blueprint"}
              </div>
              <div className="font-display text-lg font-semibold text-slate-950">
                {cardC?.value || "Bi-weekly Milestones"}
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold shrink-0">
              <Check className="w-3.5 h-3.5" />
              {cardC?.status || "Approved"}
            </span>
          </motion.div>
        </div>
      )}

      {/* PHASE 1 — ARCHITECT: Orbix-Signature Overlapping Aa Type Card + Product UI Screen + Token Inspector */}
      {phaseIdx === 1 && (
        <div className="relative z-10 flex-1 lg:h-[336px] xl:h-[352px] flex flex-col justify-between lg:block">
          {/* Top-left Type Direction & Brand Swatches */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, x: -6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_ARCHITECTURAL }}
            className="lg:absolute lg:top-2 lg:left-2 lg:w-[46%] rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.22)] z-20"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
              <span>{cardA?.label || "Visual Direction"}</span>
              <span className="text-slate-500">···</span>
            </div>
            <div className="font-display text-4xl font-semibold tracking-tight text-slate-950 my-1">
              Aa
            </div>
            <div className="text-xs font-mono text-slate-500 mb-3">
              {cardA?.value || "Inter · Space Grotesk"}
            </div>
            <div className="flex items-center -space-x-1.5">
              {["#020617", "#2563eb", "#60a5fa", "#cbd5e1"].map((swatch) => (
                <span
                  key={swatch}
                  className="w-7 h-7 rounded-full border-2 border-white shadow-xs"
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </motion.div>

          {/* Right Tall Product UI Frame */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, x: 6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: EASE_ARCHITECTURAL }}
            className="mt-3 lg:mt-0 lg:absolute lg:top-3 lg:right-2 lg:w-[53%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_22px_50px_-20px_rgba(15,23,42,0.25)] z-10"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2.5">
              <span>UI Architecture</span>
              <span className="font-mono text-[11px] text-blue-600">{cardB?.status || "Typed"}</span>
            </div>
            <div className="rounded-xl bg-slate-950 border border-blue-900/60 text-white p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-blue-300 font-mono">
                <span>{cardB?.label || "API Contracts"}</span>
                <span>99.98% SLA</span>
              </div>
              <div className="font-display text-2xl font-semibold tracking-tight">
                {cardB?.value || "OpenAPI + TS"}
              </div>
              <svg viewBox="0 0 180 42" className="w-full h-10 overflow-visible">
                <path
                  d="M0 34 C 35 32, 60 18, 95 22 C 130 26, 155 8, 180 6"
                  fill="none"
                  stroke="#60a5fa"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="180" cy="6" r="4" fill="#60a5fa" />
              </svg>
            </div>
          </motion.div>

          {/* Overlapping Bottom Component & Token Inspector */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: EASE_ARCHITECTURAL }}
            className="mt-2.5 lg:mt-0 lg:absolute lg:bottom-2 lg:left-8 lg:w-[64%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_22px_48px_-20px_rgba(15,23,42,0.28)] z-30 hidden lg:block"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2.5">
              <span>{cardC?.label || "Component System"}</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[11px]">
                {cardC?.status || "WCAG AA"}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-3 items-center">
              <div className="col-span-6 space-y-1.5 p-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/40">
                <div className="w-full py-1.5 rounded-full bg-blue-600 text-white text-[11px] font-semibold text-center">
                  Continue
                </div>
                <div className="w-full py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-medium text-center">
                  Secondary
                </div>
              </div>
              <div className="col-span-6 space-y-1.5 text-[11px] font-mono text-slate-600">
                <div className="flex justify-between px-2 py-1 rounded bg-slate-50">
                  <span>Radius</span>
                  <span className="text-slate-950 font-semibold">14px</span>
                </div>
                <div className="flex justify-between px-2 py-1 rounded bg-slate-50">
                  <span>Spacing</span>
                  <span className="text-slate-950 font-semibold">8pt Grid</span>
                </div>
                <div className="flex justify-between px-2 py-1 rounded bg-slate-50">
                  <span>State</span>
                  <span className="text-blue-600 font-semibold">{cardC?.value || "Accessible"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* PHASE 2 — BUILD: PR Diff Artifact + Dark CI Console + Weekly Sync Card */}
      {phaseIdx === 2 && (
        <div className="relative z-10 flex-1 lg:h-[336px] xl:h-[352px] flex flex-col justify-between lg:block">
          {/* Code PR Card */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, x: -6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_ARCHITECTURAL }}
            className="lg:absolute lg:top-2 lg:left-2 lg:w-[50%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.22)] z-20"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5 text-blue-600" />
                {cardA?.label || "Repository Ownership"}
              </span>
              <span className="text-blue-700 font-mono text-[11px]">+312 / -48</span>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5 font-mono text-[11px] leading-relaxed text-slate-700 space-y-0.5">
              <div className="text-blue-700 bg-blue-50 px-1.5 rounded">
                + export async function syncTenantIndex()
              </div>
              <div className="text-slate-600 px-1.5">  await db.transaction(applySchema);</div>
              <div className="text-slate-900 px-1.5">  return {"{ ok: true, owner: 'client' }"};</div>
            </div>
          </motion.div>

          {/* Dark Terminal Pipeline Card */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, x: 6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: EASE_ARCHITECTURAL }}
            className="mt-3 lg:mt-0 lg:absolute lg:top-5 lg:right-2 lg:w-[53%] rounded-2xl bg-slate-950 text-white border border-slate-800 p-4 sm:p-5 shadow-[0_24px_50px_-20px_rgba(2,6,23,0.45)] z-10"
          >
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mb-3">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-blue-400" />
                {cardB?.label || "CI & Security Checks"}
              </span>
              <span className="text-blue-300">{cardB?.status || "Passing"}</span>
            </div>
            <div className="space-y-2 text-xs font-mono">
              {[
                "tsc --noEmit · 0 errors",
                "security-check · 0 violations",
                `test suite · ${cardB?.value || "Automated"} ✓`,
              ].map((line) => (
                <div
                  key={line}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800/80 text-slate-200"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="truncate text-[11px]">{line}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Bottom Deploy Card */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: EASE_ARCHITECTURAL }}
            className="mt-2.5 lg:mt-0 lg:absolute lg:bottom-2 lg:left-8 lg:w-[60%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_20px_46px_-22px_rgba(15,23,42,0.28)] z-30 hidden lg:flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-mono text-slate-500">
                  {cardC?.label || "Staging Deployments"}
                </div>
                <div className="font-display text-lg font-semibold text-slate-950">
                  {cardC?.value || "Weekly Working Builds"}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-slate-950 text-white text-xs font-semibold">
              {cardC?.status || "Live"}
            </span>
          </motion.div>
        </div>
      )}

      {/* PHASE 3 — OPTIMIZE: Latency Comparison + Area Chart + Handoff Card */}
      {phaseIdx >= 3 && (
        <div className="relative z-10 flex-1 lg:h-[336px] xl:h-[352px] flex flex-col justify-between lg:block">
          {/* Top-left Latency Reduction Bars */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, x: -6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.42, ease: EASE_ARCHITECTURAL }}
            className="lg:absolute lg:top-2 lg:left-2 lg:w-[46%] rounded-2xl bg-white border border-slate-200/90 p-4 shadow-[0_18px_40px_-20px_rgba(15,23,42,0.22)] z-20"
          >
            <div className="text-xs font-semibold text-slate-600 mb-1">
              {cardA?.label || "P95 Query Latency"}
            </div>
            <div className="font-display text-3xl font-semibold tracking-tight text-blue-600 mb-3 tabular-nums">
              {cardA?.value || "-64%"}
            </div>
            <div className="space-y-2 text-[11px] font-mono text-slate-600">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Baseline</span>
                  <span>310ms</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 w-full" />
              </div>
              <div>
                <div className="flex justify-between mb-1 text-slate-950 font-semibold">
                  <span>{cardA?.status || "Indexed"}</span>
                  <span>19ms</span>
                </div>
                <div className="h-1.5 rounded-full bg-blue-600 w-1/4" />
              </div>
            </div>
          </motion.div>

          {/* Right Live Area Waveform Card */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16, x: 6 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            transition={{ duration: 0.48, delay: 0.06, ease: EASE_ARCHITECTURAL }}
            className="mt-3 lg:mt-0 lg:absolute lg:top-4 lg:right-2 lg:w-[54%] rounded-2xl bg-white border border-slate-200/90 p-5 shadow-[0_22px_50px_-20px_rgba(15,23,42,0.25)] z-10"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span>{cardB?.label || "Cache Hit Rate"}</span>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-mono text-[11px]">
                {cardB?.status || "Edge"}
              </span>
            </div>
            <div className="font-display text-3xl font-semibold tracking-tight text-slate-950 mb-3 tabular-nums">
              {cardB?.value || "96.4%"}
            </div>
            <svg viewBox="0 0 220 72" className="w-full h-20 overflow-visible">
              <defs>
                <linearGradient id="ftWfArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M0 58 C 40 50, 75 44, 110 28 C 145 14, 180 12, 220 6 L 220 72 L 0 72 Z"
                fill="url(#ftWfArea)"
              />
              <path
                d="M0 58 C 40 50, 75 44, 110 28 C 145 14, 180 12, 220 6"
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>

          {/* Bottom Ownership Runbook Card */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.12, ease: EASE_ARCHITECTURAL }}
            className="mt-2.5 lg:mt-0 lg:absolute lg:bottom-2 lg:left-8 lg:w-[62%] rounded-2xl bg-slate-950 text-white border border-slate-800 p-4 shadow-[0_20px_46px_-22px_rgba(2,6,23,0.45)] z-30 hidden lg:flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[11px] font-mono tracking-[0.01em] text-slate-300">
                {cardC?.label || "Infra Runbooks"}
              </div>
              <div className="font-display text-lg font-semibold">
                {cardC?.value || "IaC Ready · Zero Lock-In"}
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold shrink-0">
              {cardC?.status || "Audited"}
            </span>
          </motion.div>
        </div>
      )}
    </div>
  );
}

/**
 * Sticky scroll-pinned 4-phase engineering showcase matching Orbix's signature stage:
 * pins while scrolling across Discover -> Architect -> Build -> Optimize, then releases cleanly.
 */
export default function WorkflowStage({ config }: WorkflowStageProps) {
  const cfg = config ?? DEFAULT_WORKFLOW_STAGE;
  const entryRef = useRef<HTMLElement>(null);
  const pinTrackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const tabs = cfg.tabs.length > 0 ? cfg.tabs : DEFAULT_WORKFLOW_STAGE.tabs;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const manualScrollingRef = useRef(false);
  const manualTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (manualTimerRef.current !== null) {
        window.clearTimeout(manualTimerRef.current);
      }
    };
  }, []);

  // Dark-to-light entry backdrop transition as Approach hands off into Workflow
  const { scrollYProgress: entryProgress } = useScroll({
    target: entryRef,
    offset: ["start end", "start 0.15"],
  });

  // Sticky pin progress across all 4 cards (Discover -> Architect -> Build -> Optimize)
  const { scrollYProgress: pinProgress } = useScroll({
    target: pinTrackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(pinProgress, "change", (latest) => {
    if (prefersReduced || typeof window === "undefined") return;
    if (window.innerWidth < 1024 || manualScrollingRef.current) return;

    const nextIdx = Math.min(
      tabs.length - 1,
      Math.max(0, Math.floor(latest * tabs.length * 0.999))
    );
    setSelectedIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const sectionBg = useTransform(
    entryProgress,
    [0, 0.42, 1],
    ["#020617", "#f1f5f9", "#f8fafc"]
  );
  const headingColor = useTransform(
    entryProgress,
    [0, 0.42, 1],
    ["#ffffff", "#0f172a", "#020617"]
  );
  const subtitleColor = useTransform(
    entryProgress,
    [0, 0.42, 1],
    ["#cbd5e1", "#475569", "#475569"]
  );
  const stageClipPath = useTransform(
    pinProgress,
    [0, 0.14, 0.88, 1],
    [
      "inset(16px 3.5% round 28px)",
      "inset(0px 0% round 0px)",
      "inset(0px 0% round 0px)",
      "inset(16px 3.5% round 28px)",
    ]
  );

  if (cfg.enabled === false) return null;

  const safeIdx = Math.min(selectedIndex, tabs.length - 1);
  const activeTab = tabs[safeIdx] || tabs[0];
  const PhaseIcon = TAB_ICONS[activeTab.icon] || Compass;

  const handleTabClick = (idx: number) => {
    setSelectedIndex(idx);
    manualScrollingRef.current = true;
    if (manualTimerRef.current !== null) {
      window.clearTimeout(manualTimerRef.current);
    }
    manualTimerRef.current = window.setTimeout(() => {
      manualScrollingRef.current = false;
    }, 750);

    if (typeof window !== "undefined" && window.innerWidth >= 1024 && pinTrackRef.current) {
      const rect = pinTrackRef.current.getBoundingClientRect();
      const trackTopDoc = window.scrollY + rect.top;
      const scrollable = Math.max(0, pinTrackRef.current.offsetHeight - window.innerHeight);
      if (scrollable > 0) {
        const targetFraction = (idx + 0.14) / tabs.length;
        window.scrollTo({
          top: trackTopDoc + targetFraction * scrollable,
          behavior: "smooth",
        });
      }
    }
  };

  return (
    <motion.section
      ref={entryRef}
      id="workflow"
      aria-label="Engineering and AI workflow stages"
      style={
        prefersReduced
          ? { backgroundColor: "#f8fafc" }
          : { backgroundColor: sectionBg }
      }
      className="relative"
    >
      <motion.div
        style={prefersReduced ? { color: "#020617" } : { color: headingColor }}
        className="pt-12 sm:pt-28 pb-6 sm:pb-12 px-6 sm:px-10 lg:px-14 text-center max-w-3xl mx-auto space-y-2.5 sm:space-y-3"
      >
        <KineticHeading
          text={cfg.headline}
          highlight={cfg.gradientHighlight}
          tone="light"
          className="font-display text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.12]"
        />
        <motion.p
          style={prefersReduced ? { color: "#475569" } : { color: subtitleColor }}
          className="text-base max-w-2xl mx-auto leading-relaxed"
        >
          {cfg.subtitle}
        </motion.p>
      </motion.div>

      <div
        ref={pinTrackRef}
        className="relative pb-12 lg:pb-0 lg:min-h-[var(--workflow-pin-h)]"
        style={{
          ["--workflow-pin-h" as string]: `${cfg.pinScrollVh ?? 320}vh`,
        }}
      >
        <div className="lg:sticky lg:top-0 lg:h-[100svh] flex items-center justify-center">
          {/* Living Flowing Full-Screen Gradient Canvas (unfolds edge-to-edge when pinned) */}
          <motion.div
            style={
              prefersReduced
                ? undefined
                : ({ "--wf-clip": stageClipPath } as React.CSSProperties)
            }
            className="ft-workflow-expand relative overflow-hidden lg:h-full ft-gradient-flow flex flex-col items-center justify-center p-5 sm:p-8 lg:px-14 lg:py-8 shadow-[0_24px_60px_-24px_rgba(2,6,23,0.4)]"
          >
            <div className="relative z-10 w-full">
              {/* Flush Connected 4-Tab Pill Strip */}
              <div
                role="tablist"
                aria-label="Delivery workflow phases"
                className="grid grid-cols-4 sm:flex sm:flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 mb-3 relative z-20"
              >
                {tabs.map((tab, idx) => {
                  const isSelected = idx === safeIdx;
                  return (
                    <button
                      key={tab.id || idx}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => handleTabClick(idx)}
                      className={`relative px-2 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-[color,background-color,border-color,box-shadow] duration-200 cursor-pointer truncate ${
                        isSelected
                          ? "bg-white text-slate-950 shadow-md"
                          : "bg-slate-950/35 hover:bg-slate-950/50 text-white border border-white/25 backdrop-blur-xs"
                      }`}
                    >
                      <span>{tab.tabLabel}</span>
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="hidden sm:block absolute left-1/2 -bottom-2.5 -translate-x-1/2 w-4 h-4 bg-white rotate-45 rounded-[2px]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Seamless Connected White Split Panel */}
              <div
                role="tabpanel"
                className="relative z-10 max-w-[1280px] mx-auto rounded-[22px] sm:rounded-[28px] bg-white p-4 sm:p-8 lg:p-9 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.22)]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab.id}
                    initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.28, ease: EASE_ARCHITECTURAL }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 xl:gap-12 items-center"
                  >
                    {/* Left Phase Info + Real Stack Badges + CTA */}
                    <div className="lg:col-span-5 space-y-3.5 sm:space-y-5">
                      <div className="flex items-center justify-between">
                        <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-900">
                          <PhaseIcon className="w-5 h-5" aria-hidden="true" />
                        </div>
                        <span className="text-xs font-mono font-semibold text-slate-500">
                          0{safeIdx + 1} / 0{tabs.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight text-slate-950">
                          {activeTab.title}
                        </h3>
                        <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                          {activeTab.description}
                        </p>
                      </div>

                      {activeTab.tools.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {activeTab.tools.map((tool) => (
                            <WorkflowToolBadge key={tool} label={tool} />
                          ))}
                        </div>
                      )}

                      <div className="pt-2">
                        <Button
                          href={activeTab.ctaHref || "/contact"}
                          variant="primary"
                          size="md"
                          icon={
                            <ArrowUpRight
                              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          }
                        >
                          {activeTab.ctaText}
                        </Button>
                      </div>
                    </div>

                    {/* Right Spatial Software Artifacts */}
                    <div className="lg:col-span-7">
                      <WorkflowVisualStage
                        tab={activeTab}
                        phaseIdx={safeIdx}
                        reducedMotion={prefersReduced}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}
