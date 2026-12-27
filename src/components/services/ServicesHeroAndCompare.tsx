'use client';

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import {
  PiArrowsLeftRightDuotone as ArrowLeftRight,
  PiCheckCircleDuotone as CheckCircle2,
  PiClockDuotone as Clock,
  PiCodeDuotone as Code2,
  PiCpuDuotone as Cpu,
  PiCpuDuotone as BrainCircuit,
  PiDatabaseDuotone as Database,
  PiLockKeyDuotone as Lock,
  PiArrowsClockwiseDuotone as RefreshCw,
  PiShieldCheckDuotone as ShieldCheck,
  PiStackDuotone as Layers,
  PiStorefrontDuotone as Store,
  PiWarningCircleDuotone as FileWarning,
  PiWarningDuotone as AlertTriangle,
  PiLightningDuotone as Zap,
} from "react-icons/pi";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import {
  ClipReveal,
  InfiniteSlider,
  KineticHeading,
  ParallaxFrame,
} from "@/components/motion-primitives";
import type {
  ServiceMetricContent,
  ServicesPageContent,
} from "@/lib/site-defaults";

interface CapabilityChip {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const HERO_CAPABILITIES: readonly CapabilityChip[] = [
  { label: "Full-Stack TypeScript", Icon: Code2 },
  { label: "SaaS Architecture", Icon: Layers },
  { label: "Custom ERP & POS", Icon: Store },
  { label: "AI RAG Workflows", Icon: BrainCircuit },
  { label: "Cloud & Data Pipelines", Icon: Database },
  { label: "Legacy Modernization", Icon: RefreshCw },
];

interface LegacyJobRow {
  id: string;
  pipeline: string;
  latency: string;
  status: string;
}

const LEGACY_JOB_ROWS: readonly LegacyJobRow[] = [
  { id: "#ORD-8821", pipeline: "Inventory Sync Cron", latency: "1,420ms", status: "Stale lock" },
  { id: "#INV-4410", pipeline: "Ledger Export Batch", latency: "1,890ms", status: "CSV pending" },
  { id: "#LED-1092", pipeline: "Monolith Query Hook", latency: "2,140ms", status: "Seq scan" },
  { id: "#WMS-3304", pipeline: "Warehouse Reconciliation", latency: "980ms", status: "Manual retry" },
  { id: "#TAX-9018", pipeline: "Nightly Dump Job", latency: "1,640ms", status: "Blocked deploy" },
];

const STREAM_BAR_HEIGHTS: readonly number[] = [
  34, 48, 42, 61, 56, 74, 68, 82, 78, 91, 86, 95, 89, 98,
];

const DEFAULT_HERO_TITLE =
  "Software, cloud infrastructure, and AI systems built for your team";
const DEFAULT_HERO_SUBTITLE =
  "We work with product and engineering teams to ship customer portals, migrate cloud databases, and build internal AI tools with clear ownership.";

function splitHeadlineAccent(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) {
    return { lead: title.trim(), accent: "" };
  }
  return {
    lead: words.slice(0, -2).join(" "),
    accent: words.slice(-2).join(" "),
  };
}

function clampSplit(value: number): number {
  return Math.round(Math.min(95, Math.max(5, value)));
}

export function ServicesHero({
  sp,
  metrics,
  clients,
}: {
  sp?: ServicesPageContent;
  metrics: ServiceMetricContent[];
  clients?: string[];
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const heroTitle = sp?.heroTitle?.trim() || DEFAULT_HERO_TITLE;
  const heroSubtitle = sp?.heroSubtitle?.trim() || DEFAULT_HERO_SUBTITLE;
  const badgeText =
    sp !== undefined ? sp.heroBadge?.trim() || "Product & Engineering Practice" : null;

  const { lead, accent } = splitHeadlineAccent(heroTitle);
  const activeClients = (clients ?? [])
    .map((client) => client.trim())
    .filter(Boolean)
    .slice(0, 5);
  const showFooterStrip = metrics.length > 0 || activeClients.length > 0;

  const headingElement = (
    <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-slate-950 leading-[1.07] [text-wrap:balance] max-w-3xl">
      {lead}
      {accent ? (
        <>
          {" "}
          <span className="text-blue-600">{accent}</span>
        </>
      ) : null}
    </h1>
  );

  const subtitleElement = (
    <p className="mt-5 font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
      {heroSubtitle}
    </p>
  );

  const showcaseImageFrame = (
    <div className="relative aspect-[16/10] w-full">
      <Image
        src="/projects/jewelflows-showcase.png"
        alt="JewelFlows bullion ERP and multi-branch operations interface"
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover object-left-top"
      />
    </div>
  );

  return (
    <section className="relative bg-[#F8FAFC]/70 text-slate-950 pt-24 pb-12 sm:pt-36 sm:pb-24 overflow-x-clip border-b border-slate-200/70">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Services" },
          ]}
          className="mb-6"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 min-w-0">
            {badgeText && (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-700 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                <span>{badgeText}</span>
              </div>
            )}

            {prefersReduced ? (
              headingElement
            ) : (
              <ClipReveal immediate duration={0.6}>
                {headingElement}
              </ClipReveal>
            )}

            {prefersReduced ? (
              subtitleElement
            ) : (
              <ClipReveal immediate delay={0.08} duration={0.58}>
                {subtitleElement}
              </ClipReveal>
            )}

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button href="/contact" variant="primary" size="lg">
                Book a call
              </Button>
              <Button href="/work" variant="outline" size="lg">
                See case studies
              </Button>
            </div>

            {/* Capability Marquee / Static Reduced-Motion Strip */}
            <div className="mt-8 relative" aria-label="Core engineering capabilities">
              {prefersReduced ? (
                <div className="flex flex-wrap items-center gap-2">
                  {HERO_CAPABILITIES.map(({ label, Icon }) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] whitespace-nowrap"
                    >
                      <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <div className="relative overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#F8FAFC]/80 to-transparent z-10"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#F8FAFC]/80 to-transparent z-10"
                  />
                  <InfiniteSlider gap={12} speed={32} speedOnHover={12} className="!py-1">
                    {HERO_CAPABILITIES.map(({ label, Icon }) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] whitespace-nowrap"
                      >
                        <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                    ))}
                  </InfiniteSlider>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Multi-layer Floating UI Showcase */}
          <div className="lg:col-span-5 relative sm:pb-6">
            <div className="w-full max-w-[600px] lg:ml-auto rounded-[28px] overflow-hidden border border-slate-200/90 shadow-[0_32px_70px_-24px_rgba(15,23,42,0.22)] bg-white p-2">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-slate-100">
                {prefersReduced ? (
                  showcaseImageFrame
                ) : (
                  <ParallaxFrame distance={14} className="w-full h-full">
                    {showcaseImageFrame}
                  </ParallaxFrame>
                )}
              </div>
            </div>

            <div className="hidden sm:block sm:absolute sm:-bottom-4 sm:-left-6 lg:left-0 xl:-left-6 z-10 w-[252px] rounded-2xl border border-slate-200/90 bg-white/92 backdrop-blur-md p-2 shadow-[0_24px_48px_-18px_rgba(15,23,42,0.28)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-200/70">
                <Image
                  src="/projects/sancharone-dashboard.png"
                  alt="SancharOne enterprise field operations and billing control console"
                  fill
                  sizes="240px"
                  className="object-cover object-left-top"
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  SancharOne Ops
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-800 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
                  Live Ops
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics & Client Trust Strip */}
        {showFooterStrip && (
          <div className="mt-10 pt-8 sm:mt-14 sm:pt-10 border-t border-slate-200/80">
            {metrics.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
                {metrics.map((metric) => (
                  <div key={metric.id}>
                    <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 tabular-nums">
                      {metric.value}
                    </p>
                    <p className="text-sm sm:text-base text-slate-600 mt-1">{metric.label}</p>
                  </div>
                ))}
              </div>
            )}

            {activeClients.length > 0 && (
              <div className={metrics.length > 0 ? "mt-7 pt-6 sm:mt-10 sm:pt-8 border-t border-slate-200/70" : ""}>
                <p className="text-xs sm:text-sm font-medium text-slate-600 mb-4">
                  Trusted by product and engineering organizations
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {activeClients.map((client, idx) => (
                    <div
                      key={`${client}-${idx}`}
                      className={`flex items-center justify-center bg-white border border-slate-200/70 rounded-2xl px-4 py-3.5 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)] ${
                        activeClients.length === 5 && idx === 4
                          ? "col-span-2 sm:col-span-1"
                          : ""
                      }`.trim()}
                    >
                      <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-slate-800 truncate">
                        {client}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function BeforeAfterShowcase() {
  const prefersReduced = Boolean(useReducedMotion());
  const [splitPct, setSplitPct] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const updateSplitFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(clampSplit(rawPct));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
    }
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      setSplitPct((prev) => clampSplit(prev - step));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      setSplitPct((prev) => clampSplit(prev + step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setSplitPct(5);
    } else if (e.key === "End") {
      e.preventDefault();
      setSplitPct(95);
    }
  };

  const animateSplitClass =
    !isDragging && !prefersReduced
      ? "transition-[left,clip-path] duration-300 ease-out"
      : "";

  return (
    <section
      aria-label="Before and after architecture comparison"
      className="py-12 sm:py-26 bg-transparent text-slate-950"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 mb-8 sm:mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600" aria-hidden="true" />
            <span>Interactive Architecture Comparison</span>
          </div>

          <KineticHeading
            text="From Legacy Bottlenecks to Engineered Clarity"
            highlight="Engineered Clarity"
            tone="light"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
          />

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Drag the split handle to compare brittle legacy back-office workflows against a typed, sub-80ms production command center.
          </p>
        </div>

        {/* Safari Browser Frame */}
        <div className="w-full max-w-[1280px] mx-auto rounded-[28px] border border-slate-200/90 bg-slate-950 shadow-[0_34px_80px_-26px_rgba(15,23,42,0.24)] overflow-hidden">
          {/* Browser Chrome Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-slate-900/95 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              </div>
              <div className="rounded-full border border-white/10 bg-slate-950/90 px-3 py-1 text-[11px] font-mono text-slate-300 truncate">
                system-comparison / architecture
              </div>
            </div>

            <div
              role="group"
              aria-label="Comparison view presets"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setSplitPct(90)}
                aria-pressed={splitPct >= 80}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  splitPct >= 80
                    ? "bg-white text-slate-950"
                    : "bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                Before (Legacy)
              </button>
              <button
                type="button"
                onClick={() => setSplitPct(50)}
                aria-pressed={splitPct > 20 && splitPct < 80}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  splitPct > 20 && splitPct < 80
                    ? "bg-blue-600 text-white"
                    : "bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                Split 50%
              </button>
              <button
                type="button"
                onClick={() => setSplitPct(10)}
                aria-pressed={splitPct <= 20}
                className={`min-h-[36px] rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  splitPct <= 20
                    ? "bg-white text-slate-950 font-semibold"
                    : "bg-white/10 text-slate-200 hover:bg-white/20"
                }`}
              >
                After (Modern)
              </button>
            </div>
          </div>

          {/* Interactive Comparison Stage */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className="relative min-h-[340px] sm:min-h-[480px] md:min-h-0 md:aspect-[16/9] lg:max-h-[520px] w-full select-none touch-pan-y md:touch-none overflow-hidden cursor-ew-resize"
          >
            {/* Bottom Layer: After (Modernized Obsidian Command Center) */}
            <div className="pointer-events-none absolute inset-0 z-0 bg-[#060913] text-white p-4 sm:p-6 md:p-7 flex flex-col justify-between gap-4 overflow-hidden">
              {/* Top Modern Header */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-400 shrink-0">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-white">
                      Factual Command Center
                    </p>
                    <p className="text-[11px] sm:text-xs font-mono text-slate-300">
                      v4.2 · Typed Mesh &amp; Postgres
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/35 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200 shrink-0">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" aria-hidden="true" />
                  After · Sub-80ms
                </span>
              </div>

              {/* Telemetry KPI Row */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2 text-blue-300">
                    <span className="text-xs font-semibold">Read Latency</span>
                    <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </div>
                  <p className="mt-1 font-display text-lg sm:text-xl font-semibold text-white tabular-nums">
                    38ms p99
                  </p>
                  <p className="text-xs text-slate-300 truncate">
                    Indexed Postgres + Redis edge
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2 text-slate-200">
                    <span className="text-xs font-semibold">Release Pipeline</span>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                  </div>
                  <p className="mt-1 font-display text-lg sm:text-xl font-semibold text-white">
                    Zero-downtime deploy
                  </p>
                  <p className="text-xs text-slate-300 truncate">
                    Blue-green CI + instant rollback
                  </p>
                </div>

                <div className="rounded-2xl border border-white/15 bg-white/[0.04] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2 text-slate-200">
                    <span className="text-xs font-semibold">API &amp; Intelligence</span>
                    <Cpu className="w-3.5 h-3.5 shrink-0 text-blue-400" aria-hidden="true" />
                  </div>
                  <p className="mt-1 font-display text-lg sm:text-xl font-semibold text-white">
                    Typed GraphQL &amp; RAG
                  </p>
                  <p className="text-xs text-slate-300 truncate">
                    Permission-scoped citations
                  </p>
                </div>
              </div>

              {/* Bottom Stage: Live Stream Telemetry + Real Product Preview */}
              <div className="relative z-10 grid grid-cols-12 gap-3 flex-1 min-h-0">
                <div className="col-span-12 sm:col-span-7 rounded-2xl border border-white/10 bg-slate-900/80 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-white">
                        Live Stream Telemetry
                      </p>
                      <p className="text-xs text-slate-300">
                        Event throughput &amp; query health
                      </p>
                    </div>
                    <span className="rounded-full bg-white/[0.08] border border-white/15 px-2.5 py-0.5 text-xs font-mono font-semibold text-blue-200">
                      99.98% SLA
                    </span>
                  </div>

                  <div
                    aria-hidden="true"
                    className="flex items-end gap-1.5 h-20 sm:h-24 pt-2 border-b border-white/10 pb-2"
                  >
                    {STREAM_BAR_HEIGHTS.map((heightPct, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 rounded-t-sm ${
                          idx >= 10
                            ? "bg-blue-500"
                            : "bg-slate-600/80"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                      Schema migration #412 verified · 18ms
                    </span>
                    <span className="text-blue-300 font-semibold">0 failed jobs</span>
                  </div>
                </div>

                <div className="hidden sm:flex sm:col-span-5 flex-col rounded-2xl border border-white/10 bg-slate-900/80 p-2.5">
                  <div className="relative flex-1 min-h-[120px] w-full overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                    <Image
                      src="/projects/restroone-kds.png"
                      alt="RestroOne modernized live kitchen display and dispatch interface"
                      fill
                      sizes="(max-width: 1024px) 42vw, 520px"
                      draggable={false}
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 px-1">
                    <span className="text-xs font-medium text-slate-200 truncate">
                      Production UI · RestroOne
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-blue-300 shrink-0">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400" aria-hidden="true" />
                      Synced
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Top Clipped Layer: Before (Daylight Legacy System) */}
            <div
              className={`pointer-events-none absolute inset-0 z-20 bg-[#f4f5f7] text-slate-900 p-4 sm:p-6 md:p-7 flex flex-col justify-between gap-3.5 overflow-hidden ${animateSplitClass}`.trim()}
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              {/* Top Legacy Header */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-300/80 pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-900 shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                    Before · Fragmented Legacy
                  </span>
                  <span className="hidden md:inline text-xs font-mono text-slate-600 truncate">
                    ERP_OPS_LEGACY v2.4 (On-Prem Monolith)
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-mono text-slate-700 shrink-0">
                  <Clock className="w-3 h-3 text-slate-600 shrink-0" aria-hidden="true" />
                  Last sync: 42m ago
                </span>
              </div>

              {/* Cluttered Multi-Pane Legacy Workspace */}
              <div className="grid grid-cols-12 gap-3 flex-1 min-h-0">
                {/* Left Cluttered Form Sidebar */}
                <div className="hidden sm:flex sm:col-span-3 flex-col justify-between rounded-xl border border-slate-300 bg-white p-3 gap-2">
                  <div className="space-y-2">
                    <p className="text-[11px] font-mono font-medium tracking-[0.01em] text-slate-600">
                      Batch Filter Pane
                    </p>
                    <div className="space-y-1.5">
                      <div className="rounded border border-slate-300 bg-slate-100 px-2 py-1.5 text-xs text-slate-700">
                        Branch: ALL_MANUAL
                      </div>
                      <div className="rounded border border-slate-300 bg-slate-100 px-2 py-1.5 text-xs text-slate-700">
                        Cutoff: EOD_CSV_1800
                      </div>
                      <div className="rounded border border-slate-300 bg-slate-100 px-2 py-1.5 text-xs text-slate-700">
                        Lock: Table_Write_Lock
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-300 bg-slate-100 p-2.5 text-xs text-slate-900 leading-snug">
                    <p className="font-semibold flex items-center gap-1">
                      <FileWarning className="w-3.5 h-3.5 shrink-0 text-slate-700" aria-hidden="true" />
                      Schema drift
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      Re-upload workbook before billing close.
                    </p>
                  </div>
                </div>

                {/* Right Warning Strip + Unindexed Spreadsheet Table */}
                <div className="col-span-12 sm:col-span-9 flex flex-col gap-3 min-h-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-900">
                      <Clock className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                      1,420ms query
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-200/80 px-3 py-1 text-xs font-semibold text-slate-900">
                      <FileWarning className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                      Manual CSV export
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-900">
                      <Lock className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                      Blocked deploy
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 rounded-xl border border-slate-300 bg-white overflow-hidden flex flex-col">
                    <div className="grid grid-cols-12 border-b border-slate-300 bg-slate-200/80 px-3 py-2 text-[11px] font-mono font-medium tracking-[0.01em] text-slate-700">
                      <span className="col-span-3">Job ID</span>
                      <span className="col-span-4">Legacy Script</span>
                      <span className="col-span-2">Query</span>
                      <span className="col-span-3 text-right">State</span>
                    </div>
                    <div className="divide-y divide-slate-200 text-xs font-mono flex-1">
                      {LEGACY_JOB_ROWS.map((row) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-12 items-center px-3 py-2.5 text-slate-800"
                        >
                          <span className="col-span-3 font-semibold text-slate-900 truncate">
                            {row.id}
                          </span>
                          <span className="col-span-4 text-slate-600 truncate pr-2">
                            {row.pipeline}
                          </span>
                          <span className="col-span-2 text-slate-800 font-semibold tabular-nums">
                            {row.latency}
                          </span>
                          <span className="col-span-3 text-right">
                            <span className="inline-block rounded bg-slate-200/80 border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
                              {row.status}
                            </span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-300/80 pt-2.5 text-xs font-mono text-slate-600">
                <span>Unindexed SQL joins · Manual file handoffs · Tightly coupled cron</span>
                <span>Downtime window: 2h / release</span>
              </div>
            </div>

            {/* Interactive Vertical Split Divider & Accessible Slider Handle */}
            <div
              className={`pointer-events-none absolute inset-y-0 z-30 -translate-x-1/2 flex items-center justify-center ${animateSplitClass}`.trim()}
              style={{ left: `${splitPct}%` }}
            >
              <div className="h-full w-[2px] bg-white/95" />
              <button
                type="button"
                role="slider"
                aria-label="Compare legacy and modernized architecture"
                aria-valuemin={5}
                aria-valuemax={95}
                aria-valuenow={splitPct}
                aria-valuetext={`${splitPct}% legacy view, ${100 - splitPct}% modernized view`}
                onKeyDown={handleSliderKeyDown}
                className="pointer-events-auto absolute flex h-11 w-11 cursor-ew-resize items-center justify-center rounded-full border border-slate-200 bg-white text-slate-950 shadow-[0_8px_24px_rgba(15,23,42,0.22)] transition-[background-color,transform] duration-150 hover:bg-slate-50 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
