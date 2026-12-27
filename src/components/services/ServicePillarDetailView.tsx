'use client';

import React, { useId, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from "lucide-react";
import {
  PiCheckCircleDuotone as CheckCircle2,
  PiCodeDuotone as Code2,
  PiCpuDuotone as Cpu,
  PiShieldCheckDuotone as ShieldCheck,
  PiStackDuotone as Layers,
} from "react-icons/pi";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import BlurHighlight from "@/components/ui/BlurHighlight";
import FaqList from "@/components/ui/FaqList";
import {
  ClipReveal,
  KineticHeading,
  ParallaxFrame,
} from "@/components/motion-primitives";
import type { ServicePillarSpec } from "@/lib/seo-pillars";
import { resolveServiceVisual } from "@/lib/service-media";

const ARCH_ICONS = [Layers, Cpu, Code2] as const;

function splitPillarTitleAccent(title: string): { lead: string; accent: string } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return { lead: title.trim(), accent: "" };
  }
  const shouldUseTwoWords =
    words.length >= 4 && words[words.length - 2] !== "&";
  const accentCount = shouldUseTwoWords ? 2 : 1;
  return {
    lead: words.slice(0, -accentCount).join(" "),
    accent: words.slice(-accentCount).join(" "),
  };
}

/**
 * Full-width Orbix-inspired hero, outcomes/deliverables split, obsidian
 * engineering architecture showcase, and optional staged delivery timeline
 * for `/services/[slug]`.
 */
export function ServicePillarUpperShowcase({
  pillar,
}: {
  pillar: ServicePillarSpec;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeArchIdx, setActiveArchIdx] = useState(0);
  const rawGradientId = useId();
  const signalGradientId = `pillar-signal-${rawGradientId.replace(/:/g, "")}`;

  const visual = resolveServiceVisual({ title: pillar.title, icon: pillar.slug });
  const { lead, accent } = splitPillarTitleAccent(pillar.title);
  const archHighlights = pillar.architectureHighlights.slice(0, 3);
  const nodeCoords = [
    { x: 200, y: 66 },
    { x: 600, y: 36 },
    { x: 1000, y: 66 },
  ] as const;

  const headingEl = (
    <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight text-slate-950 leading-[1.06] [text-wrap:balance] max-w-3xl">
      {lead}
      {accent ? (
        <>
          {" "}
          <span className="text-blue-600">{accent}</span>
        </>
      ) : null}
    </h1>
  );

  const summaryEl = (
    <BlurHighlight
      as="p"
      highlightedBits={[
        "production",
        "repositories",
        "architecture",
        "CI/CD",
        "latency",
        "audit",
        "scalable",
        "handoffs",
        "TypeScript",
        "workflows",
      ]}
      highlightColor="rgba(37, 99, 235, 0.14)"
      highlightTextColor="#0F172A"
      className="mt-5 font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]"
    >
      {pillar.heroSummary}
    </BlurHighlight>
  );

  const heroImageFrame = (
    <div className="relative aspect-[4/3] w-full scale-[1.05]">
      <Image
        src={visual.src}
        alt={visual.alt}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 45vw"
        className="object-cover object-center"
      />
    </div>
  );

  return (
    <>
      {/* 1. FULL-WIDTH SPLIT HERO */}
      <section className="relative bg-[#F8FAFC]/70 text-slate-950 pt-24 pb-12 sm:pt-36 sm:pb-24 overflow-x-clip border-b border-slate-200/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Services", href: "/services" },
              { name: pillar.title },
            ]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 min-w-0">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold tracking-wide text-slate-700 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-blue-600"
                  aria-hidden="true"
                />
                <span>{pillar.shortName} Practice</span>
              </div>

              {prefersReduced ? (
                headingEl
              ) : (
                <ClipReveal immediate duration={0.6}>
                  {headingEl}
                </ClipReveal>
              )}

              {prefersReduced ? (
                summaryEl
              ) : (
                <ClipReveal immediate delay={0.08} duration={0.58}>
                  {summaryEl}
                </ClipReveal>
              )}

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Button href="/contact" variant="primary" size="lg">
                  Scope your engagement
                </Button>
                <Button href="/work" variant="outline" size="lg">
                  Browse production builds
                </Button>
              </div>

              {pillar.deliverables.length > 0 && (
                <div
                  className="mt-8 flex flex-wrap items-center gap-2"
                  aria-label="Key deliverables"
                >
                  {pillar.deliverables.slice(0, 4).map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-blue-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Real Service Artwork */}
            <div className="lg:col-span-5 relative sm:pb-6">
              <div className="w-full max-w-[600px] lg:ml-auto rounded-[28px] overflow-hidden border border-slate-200/90 shadow-[0_32px_70px_-24px_rgba(15,23,42,0.22)] bg-white p-2">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-slate-950">
                  {prefersReduced ? (
                    heroImageFrame
                  ) : (
                    <ParallaxFrame distance={14} className="w-full h-full">
                      {heroImageFrame}
                    </ParallaxFrame>
                  )}
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3 sm:absolute sm:-bottom-4 sm:-left-6 lg:left-0 xl:-left-6 z-10 max-w-[270px] rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-4 py-3 shadow-[0_24px_48px_-18px_rgba(15,23,42,0.24)]">
                <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-950 truncate">
                    {pillar.shortName}
                  </p>
                  <p className="text-xs text-slate-600 truncate">
                    {pillar.complianceStandards[0] || "Direct repository handover"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUTCOMES & CORE DELIVERABLES */}
      <section
        aria-label="Engagement outcomes and deliverables"
        className="py-12 sm:py-24 bg-transparent text-slate-950 border-b border-slate-200/70 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Column: Outcomes + Optional Compliance Standards */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700">
                  Scope &amp; Ownership
                </div>

                <KineticHeading
                  text="What your project can include"
                  highlight="can include"
                  tone="light"
                  as="h2"
                  className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
                />

                <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
                  Built by embedded senior engineers directly inside your source repositories.
                </p>
              </div>

              <ul className="divide-y divide-slate-200 border-y border-slate-200">
                {pillar.outcomes.map((outcome) => (
                  <li
                    key={outcome}
                    className="py-4 flex items-start gap-3 text-base text-slate-800 leading-relaxed"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-blue-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>

              {pillar.complianceStandards.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <p className="text-xs sm:text-sm font-medium tracking-[0.01em] text-slate-600">
                    Controls &amp; Standards
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {pillar.complianceStandards.map((std) => (
                      <span
                        key={std}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs sm:text-sm font-mono font-medium text-slate-800"
                      >
                        <ShieldCheck
                          className="w-4 h-4 text-blue-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{std}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Core Deliverables (Horizontal swipe rail on < md) */}
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                  Core Deliverables
                </h2>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs sm:text-sm font-mono font-medium text-slate-700 tabular-nums">
                  {pillar.deliverables.length} items
                </span>
              </div>

              <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 gap-3.5 md:gap-4 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {pillar.deliverables.map((item, idx) => (
                  <article
                    key={item}
                    className="w-[78vw] max-w-[300px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[20px] border border-slate-200/85 bg-[#F8FAFC] p-5 sm:p-6 flex flex-col justify-between gap-4 transition-colors duration-200 hover:border-blue-300 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs sm:text-sm font-semibold text-blue-700 tabular-nums">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-full bg-white border border-slate-200/80 text-slate-700 flex items-center justify-center"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-950 leading-snug">
                      {item}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. OBSIDIAN CONTRAST ENGINEERING ARCHITECTURE & CAPABILITIES */}
      <section
        aria-label="Engineering architecture and capabilities"
        className="relative bg-[#050814] text-white py-14 sm:py-20 lg:py-24 overflow-x-clip"
      >
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/20 backdrop-blur-md text-xs sm:text-sm font-medium text-blue-200">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-blue-400"
                />
                <span>Engineering Architecture</span>
              </div>

              <KineticHeading
                text="What we build and how"
                highlight="and how"
                tone="dark"
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-white leading-[1.1] [text-wrap:balance]"
              />

              <p className="text-base text-slate-200 max-w-2xl leading-relaxed [text-wrap:pretty]">
                Agree the requirements, implementation and handover before development begins.
              </p>
            </div>

            <div>
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center gap-2 shrink-0 min-h-[46px] px-6 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814]"
              >
                <span>Scope architecture</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="md:rounded-[28px] md:border md:border-white/12 md:bg-white/[0.03] md:p-6 lg:p-8 md:shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)]">
            {archHighlights.length === 3 && (
              <div className="hidden md:block mb-4">
                <svg
                  viewBox="0 0 1200 104"
                  fill="none"
                  aria-hidden="true"
                  className="w-full h-auto max-h-[112px] overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id={signalGradientId}
                      x1="200"
                      y1="66"
                      x2="1000"
                      y2="66"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop offset="0%" stopColor="#60A5FA" />
                      <stop offset="50%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="#2563EB" />
                    </linearGradient>
                  </defs>

                  <path
                    d="M 36 94 Q 600 10 1164 94"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                  />

                  <path
                    d="M 200 66 Q 400 28 600 36 Q 800 28 1000 66"
                    stroke="rgba(96,165,250,0.28)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  <motion.path
                    d="M 200 66 Q 400 28 600 36 Q 800 28 1000 66"
                    stroke={`url(#${signalGradientId})`}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="32 188"
                    initial={{ strokeDashoffset: 0 }}
                    animate={
                      prefersReduced
                        ? { strokeDashoffset: 0 }
                        : { strokeDashoffset: [0, -220] }
                    }
                    transition={
                      prefersReduced
                        ? undefined
                        : { duration: 2.8, repeat: Infinity, ease: "linear" }
                    }
                  />

                  {nodeCoords.map((coord, idx) => {
                    const isActive = idx === activeArchIdx;
                    return (
                      <g key={coord.x}>
                        <line
                          x1={coord.x}
                          y1={coord.y + 8}
                          x2={coord.x}
                          y2={100}
                          stroke={
                            isActive
                              ? "rgba(96,165,250,0.65)"
                              : "rgba(255,255,255,0.12)"
                          }
                          strokeWidth={isActive ? "1.75" : "1"}
                          strokeDasharray="3 4"
                        />
                        {isActive && (
                          <circle
                            cx={coord.x}
                            cy={coord.y}
                            r={13}
                            fill="rgba(96,165,250,0.16)"
                          />
                        )}
                        <circle
                          cx={coord.x}
                          cy={coord.y}
                          r={isActive ? 7 : 5}
                          fill={isActive ? "#60A5FA" : "#0F172A"}
                          stroke={
                            isActive ? "#DBEAFE" : "rgba(148,163,184,0.55)"
                          }
                          strokeWidth="2"
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}

            <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {pillar.architectureHighlights.map((item, idx) => {
                const isActive = idx === activeArchIdx;
                const Icon = ARCH_ICONS[idx % ARCH_ICONS.length];

                return (
                  <button
                    key={item.title}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveArchIdx(idx)}
                    className={`w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center text-left rounded-[22px] p-5 sm:p-6 border transition-[background-color,border-color] duration-200 flex flex-col justify-between gap-5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814] ${
                      isActive
                        ? "bg-white/[0.08] border-blue-400/50"
                        : "bg-white/[0.025] border-white/12 hover:border-white/25 hover:bg-white/[0.05]"
                    }`}
                  >
                    <span className="block space-y-4 w-full">
                      <span className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors ${
                            isActive
                              ? "bg-blue-400/15 border-blue-400/40 text-blue-300"
                              : "bg-white/[0.04] border-white/12 text-slate-300"
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="text-xs sm:text-sm font-mono font-medium text-slate-300 tabular-nums">
                          0{idx + 1}
                        </span>
                      </span>

                      <span
                        role="heading"
                        aria-level={3}
                        className="block font-display text-xl font-semibold tracking-tight text-white leading-snug"
                      >
                        {item.title}
                      </span>

                      <span className="block text-sm sm:text-base text-slate-200 leading-relaxed [text-wrap:pretty]">
                        {item.detail}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 4. OPTIONAL STAGED DELIVERY CADENCE */}
      {pillar.deliverySteps && pillar.deliverySteps.length > 0 && (
        <section
          aria-label="Delivery stages from scope to handover"
          className="py-12 sm:py-24 bg-transparent text-slate-950 border-b border-slate-200/70 overflow-x-clip"
        >
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-12">
            <div className="space-y-3">
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700">
                Delivery Cadence
              </div>
              <KineticHeading
                text="From scope to handover"
                highlight="handover"
                tone="light"
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
              />
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
                A staged process with agreed responsibilities and review points.
              </p>
            </div>

            <ol className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {pillar.deliverySteps.map((step, index) => (
                <li
                  key={step.title}
                  className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[22px] border border-slate-200/85 bg-[#F8FAFC] p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-blue-300 hover:bg-white transition-colors"
                >
                  <div className="space-y-3">
                    <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-1 font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      Stage 0{index + 1}
                    </span>
                    <h3 className="font-display text-xl font-semibold tracking-tight text-slate-950">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 [text-wrap:pretty]">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </>
  );
}

/**
 * Sticky 2-column FAQ + Intro Call card + sibling engineering practices strip
 * for `/services/[slug]`.
 */
export function ServicePillarFaqAndSiblingBand({
  pillar,
  siblingPillars,
}: {
  pillar: ServicePillarSpec;
  siblingPillars: ReadonlyArray<ServicePillarSpec>;
}) {
  return (
    <section
      id="faq"
      aria-label={`${pillar.shortName} frequently asked questions and other practices`}
      className="py-12 sm:py-24 bg-transparent text-slate-950 border-b border-slate-200/70 overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-14 sm:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-3">
              <KineticHeading
                text={`${pillar.shortName} Questions`}
                highlight="Questions"
                tone="light"
                as="h2"
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
              />
              <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                Direct answers on architecture scoping, ownership, and team workflows.
              </p>
            </div>

            <Link
              href="/contact"
              className="group block rounded-[22px] bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-slate-300 p-4 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] hover:shadow-[0_14px_34px_-18px_rgba(15,23,42,0.18)] transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 shrink-0">
                    <Image
                      src="/images/engineering-pair.jpg"
                      alt="Factual Technologies engineering leads pairing on system architecture"
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-blue-600">
                      Let&apos;s Talk
                    </div>
                    <div className="font-display text-lg font-semibold tracking-tight text-slate-950 truncate">
                      Book an Intro Call
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600 truncate mt-0.5">
                      Engineering Lead · Factual Technologies
                    </div>
                  </div>
                </div>

                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white text-slate-700 flex items-center justify-center transition-colors duration-200 shrink-0">
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          </div>

          <div className="lg:col-span-7">
            <FaqList faqs={pillar.faqs} surface="flat" defaultOpenFirst />
          </div>
        </div>

        {/* Other Core Practices */}
        <div className="pt-10 sm:pt-14 border-t border-slate-200/80 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">
              Other core practices
            </h2>
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
            >
              <span>All engineering services</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 lg:grid-cols-5 gap-3.5 md:gap-4 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {siblingPillars.map((other) => {
              const otherVisual = resolveServiceVisual({
                title: other.title,
                icon: other.slug,
              });
              return (
                <Link
                  key={other.slug}
                  href={`/services/${other.slug}`}
                  className="group w-[74vw] max-w-[260px] md:w-auto md:max-w-none shrink-0 snap-center rounded-[20px] border border-slate-200/85 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 p-4 flex flex-col justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-950 border border-slate-200/70">
                      <Image
                        src={otherVisual.src}
                        alt={otherVisual.alt}
                        fill
                        sizes="(max-width: 768px) 74vw, 20vw"
                        className="object-cover"
                      />
                    </div>
                    <h3 className="font-display text-base font-semibold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors leading-snug">
                      {other.title}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800 group-hover:text-blue-600">
                    <span>Explore practice</span>
                    <ArrowUpRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
