'use client';

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import {
  PiBrainDuotone as Brain,
  PiCloudCheckDuotone as Cloud,
  PiCodeDuotone as Code2,
  PiCpuDuotone as BrainCircuit,
  PiCpuDuotone as Cpu,
  PiDatabaseDuotone as Database,
  PiGlobeDuotone as Globe,
  PiRocketLaunchDuotone as Rocket,
  PiShieldCheckDuotone as ShieldCheck,
  PiStackDuotone as Layers,
} from "react-icons/pi";
import { KineticHeading, Reveal, StaggerGroup, StaggerItem } from "@/components/motion-primitives";
import Button from "@/components/ui/Button";
import {
  DEVELOPMENT_SERVICE_SLUGS,
  SERVICE_PILLARS,
  getServicePillarHref,
} from "@/lib/seo-pillars";
import { resolveServiceVisual } from "@/lib/service-media";
import type {
  ProcessStepContent,
  ServiceContent,
  ServiceMetricContent,
  StrategicPillarContent,
} from "@/lib/site-defaults";

interface ArchitectureSignalNode {
  id: string;
  layer: string;
  title: string;
  summary: string;
  telemetryTag: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const ARCHITECTURE_SIGNAL_NODES: readonly ArchitectureSignalNode[] = [
  {
    id: "apis",
    layer: "Layer 01 · Client & Edge",
    title: "Typed APIs & Portals",
    summary:
      "Server-rendered Next.js portals, GraphQL or REST contracts, and automated CI test suites authored straight inside your repository.",
    telemetryTag: "Weekly staging parity",
    href: "/services/digital-product-engineering",
    Icon: Code2,
  },
  {
    id: "ai",
    layer: "Layer 02 · Retrieval & Evals",
    title: "Grounded AI & Automation",
    summary:
      "Permission-scoped hybrid retrieval, verifiable primary-source citations, and deterministic prompt evaluation harnesses in CI.",
    telemetryTag: "ACL-enforced retrieval",
    href: "/services/ai-systems-automation",
    Icon: BrainCircuit,
  },
  {
    id: "cloud",
    layer: "Layer 03 · Streaming & IaC",
    title: "Multi-Region Cloud Data",
    summary:
      "Partitioned Kafka ingestion, Kubernetes topologies, and reproducible Terraform modules built for zero-downtime cutovers.",
    telemetryTag: "Idempotent cutovers",
    href: "/services/cloud-infrastructure-data",
    Icon: Cloud,
  },
];

interface EntryPathCard {
  stage: string;
  title: string;
  description: string;
  ctaText: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const ENTRY_PATH_CARDS: readonly EntryPathCard[] = [
  {
    stage: "Stage 01 · Dedicated Squad",
    title: "Scale Engineering Bandwidth Fast",
    description:
      "Embed senior full-stack, AI, and cloud engineers directly into your sprint cadence—building multi-tenant SaaS products with full repository ownership.",
    ctaText: "Explore SaaS Pods",
    href: "/services/saas-development",
    Icon: Layers,
  },
  {
    stage: "Stage 02 · Zero-to-One Build",
    title: "Launch Custom Business Software",
    description:
      "Replace fragile spreadsheets and disconnected internal tools with custom ERPs, CRMs, and role-scoped portals engineered around your actual operations.",
    ctaText: "Explore Custom Software",
    href: "/services/custom-software-development",
    Icon: Cpu,
  },
  {
    stage: "Stage 03 · Modernize & Unblock",
    title: "Upgrade Slow Apps & Web Platforms",
    description:
      "Re-architect aging monoliths into fast Next.js customer portals, ecommerce systems, and decoupled APIs without disrupting daily operations.",
    ctaText: "Explore Web Engineering",
    href: "/services/website-development",
    Icon: Globe,
  },
];

const BENTO_COL_SPAN_PATTERN = [1, 2, 1, 2, 1, 1] as const;

function ThreeSlashEmblem() {
  return (
    <svg
      width="32"
      height="20"
      viewBox="0 0 32 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M5 18L11 2"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="1"
      />
      <path
        d="M14 18L20 2"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <path
        d="M23 18L29 2"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeOpacity="0.22"
      />
    </svg>
  );
}

function getPillarIcon(iconName: string) {
  const key = (iconName || "").trim().toLowerCase();
  if (key === "rocket") return Rocket;
  if (key === "brain") return Brain;
  if (key === "database") return Database;
  return ShieldCheck;
}

/** Dark telemetry and live architecture signal stage for the services overview. */
export function DarkTelemetryStage({
  metrics,
}: {
  metrics: ServiceMetricContent[];
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const rawGradientId = useId();
  const signalGradientId = `signal-pulse-${rawGradientId.replace(/:/g, "")}`;

  const activeNode =
    ARCHITECTURE_SIGNAL_NODES[activeNodeIdx] ?? ARCHITECTURE_SIGNAL_NODES[0];
  const nodeCoords = [
    { x: 200, y: 76 },
    { x: 600, y: 42 },
    { x: 1000, y: 76 },
  ] as const;

  return (
    <section
      aria-label="Production telemetry and architecture craft"
      className="bg-[#050814] text-white py-12 sm:py-20 lg:py-24 overflow-x-clip relative"
    >
      {/* Subtle cobalt radial gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-20 left-1/2 -translate-x-1/2 w-[960px] max-w-[120vw] h-[520px] rounded-full opacity-90"
          style={{
            background:
              "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37, 99, 235, 0.24) 0%, rgba(56, 189, 248, 0.1) 44%, rgba(5, 8, 20, 0) 74%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/20 backdrop-blur-md text-xs sm:text-sm font-medium text-blue-200">
            <span
              aria-hidden="true"
              className="w-1.5 h-1.5 rounded-full bg-blue-400"
            />
            <span>Production Telemetry &amp; Craft</span>
          </div>

          <KineticHeading
            text="Engineered for Scale, Speed, and Long-Term Ownership"
            highlight="Long-Term Ownership"
            tone="dark"
            className="font-display text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight text-white leading-[1.1] [text-wrap:balance]"
          />

          <p className="text-base text-slate-200 max-w-2xl mx-auto leading-relaxed [text-wrap:pretty]">
            Every system ships with clear module contracts, automated regression checks, and reproducible cloud configuration inside your repositories.
          </p>
        </div>

        {/* Interactive 3-node Live Architecture Signal Stage */}
        <Reveal y={18} duration={0.6}>
          <div className="w-full rounded-[28px] border border-white/12 bg-white/[0.03] p-5 sm:p-6 lg:p-8 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.9)]">
            {/* Curved SVG horizon / flow diagram */}
            <div className="hidden md:block mb-3">
              <svg
                viewBox="0 0 1200 124"
                fill="none"
                aria-hidden="true"
                className="w-full h-auto max-h-[120px] overflow-visible"
              >
                <defs>
                  <linearGradient
                    id={signalGradientId}
                    x1="200"
                    y1="76"
                    x2="1000"
                    y2="76"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>

                {/* Ambient horizon arc */}
                <path
                  d="M 36 108 Q 600 12 1164 108"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />

                {/* Base signal link curve */}
                <path
                  d="M 200 76 Q 400 34 600 42 Q 800 34 1000 76"
                  stroke="rgba(96,165,250,0.28)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Animated stroke-dashoffset signal pulse */}
                <motion.path
                  d="M 200 76 Q 400 34 600 42 Q 800 34 1000 76"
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
                      : { duration: 2.6, repeat: Infinity, ease: "linear" }
                  }
                />

                {/* Vertical connectors & node anchors */}
                {nodeCoords.map((coord, idx) => {
                  const isActive = idx === activeNodeIdx;
                  return (
                    <g key={coord.x}>
                      <line
                        x1={coord.x}
                        y1={coord.y + 8}
                        x2={coord.x}
                        y2={120}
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
                          r={14}
                          fill="rgba(96,165,250,0.16)"
                        />
                      )}
                      <circle
                        cx={coord.x}
                        cy={coord.y}
                        r={isActive ? 7 : 5}
                        fill={isActive ? "#60A5FA" : "#0F172A"}
                        stroke={isActive ? "#DBEAFE" : "rgba(148,163,184,0.55)"}
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* 3 interactive architecture nodes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ARCHITECTURE_SIGNAL_NODES.map((node, idx) => {
                const isActive = idx === activeNodeIdx;
                const NodeIcon = node.Icon;

                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveNodeIdx(idx)}
                    className={`group text-left rounded-2xl p-4 sm:p-5 border transition-[background-color,border-color] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814] ${
                      isActive
                        ? "bg-white/[0.08] border-blue-400/50"
                        : "bg-white/[0.025] border-white/10 hover:border-white/25 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
                          isActive
                            ? "bg-blue-400/15 border-blue-400/40 text-blue-300"
                            : "bg-white/[0.04] border-white/10 text-slate-300 group-hover:text-white"
                        }`}
                      >
                        <NodeIcon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <span className="text-xs font-medium text-slate-300 tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-blue-300 mb-1">
                      {node.layer}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
                      {node.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {node.telemetryTag}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active node architectural detail strip */}
            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                <span className="font-semibold text-white">
                  {activeNode.title}:
                </span>{" "}
                {activeNode.summary}
              </p>
              <Link
                href={activeNode.href}
                className="group inline-flex items-center gap-1.5 shrink-0 min-h-[44px] px-4 py-2 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814]"
              >
                <span>Inspect architecture</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Bottom obsidian stat row — omitted cleanly when metrics is empty */}
        {metrics.length > 0 && (
          <StaggerGroup className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-white/10 pt-10">
            {metrics.map((metric) => (
              <StaggerItem key={metric.id || metric.label} y={14}>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
                    {metric.value}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-snug">
                    {metric.label}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </section>
  );
}

/** How We Help 2x2 entry paths + Core Services asymmetric 4-column bento grid. */
export function HowWeHelpAndServicesBento({
  services,
}: {
  services: ServiceContent[];
}) {
  const activeCmsServices = services.filter((s) => s.enabled !== false);
  const seenHrefs = new Set(
    activeCmsServices.map((s) => getServicePillarHref(s.title))
  );
  const seenTitles = new Set(
    activeCmsServices.map((s) => (s.title || "").trim().toLowerCase())
  );

  const developmentPillars = SERVICE_PILLARS.filter(
    (pillar) =>
      DEVELOPMENT_SERVICE_SLUGS.some((slug) => slug === pillar.slug) &&
      !seenHrefs.has(`/services/${pillar.slug}`) &&
      !seenTitles.has(pillar.title.trim().toLowerCase())
  );

  const bentoServices = [
    ...activeCmsServices.map((s, idx) => ({
      id: s.id || `cms-service-${idx}`,
      title: s.title,
      description: s.description,
      capabilities: s.capabilities ?? [],
      href: getServicePillarHref(s.title),
      media: resolveServiceVisual({ title: s.title, icon: s.icon }),
    })),
    ...developmentPillars.map((pillar) => ({
      id: `pillar-${pillar.slug}`,
      title: pillar.title,
      description: pillar.seoDescription,
      capabilities: pillar.deliverables,
      href: `/services/${pillar.slug}`,
      media: resolveServiceVisual({ title: pillar.title, icon: pillar.slug }),
    })),
  ];

  return (
    <>
      {/* Part A — "How We Help" 2x2 Entry Paths */}
      <section
        aria-label="How we help"
        className="bg-[#F7F8FA]/70 text-slate-950 py-12 sm:py-26 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-7 sm:space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-700">
              How We Help
            </div>

            <KineticHeading
              text="Choose the Starting Point That Fits Your Roadmap"
              highlight="Your Roadmap"
              tone="light"
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
            />
          </div>

          <StaggerGroup className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {ENTRY_PATH_CARDS.map((card) => {
              const CardIcon = card.Icon;
              return (
                <StaggerItem
                  key={card.stage}
                  y={16}
                  className="w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center"
                >
                  <article className="h-full rounded-[24px] bg-white border border-slate-200/85 p-5 sm:p-8 flex flex-col justify-between gap-5 sm:gap-7 transition-colors duration-200 hover:border-blue-300">
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-blue-700">
                          {card.stage}
                        </span>
                        <ThreeSlashEmblem />
                      </div>

                      <div className="w-11 h-11 rounded-2xl bg-slate-100 border border-slate-200/70 text-slate-900 flex items-center justify-center">
                        <CardIcon className="w-5 h-5" aria-hidden="true" />
                      </div>

                      <div className="space-y-2.5">
                        <h3 className="font-display text-2xl font-semibold tracking-tight text-slate-950 leading-snug">
                          {card.title}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed [text-wrap:pretty]">
                          {card.description}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Button
                        href={card.href}
                        variant="primary"
                        size="sm"
                        icon={
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        }
                      >
                        {card.ctaText}
                      </Button>
                    </div>
                  </article>
                </StaggerItem>
              );
            })}

            {/* Card 4: Full-bleed rounded editorial photo */}
            <StaggerItem
              y={16}
              className="w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center"
            >
              <div className="min-h-[260px] h-full rounded-[24px] overflow-hidden relative group border border-slate-200/85 bg-slate-900">
                <Image
                  src="/images/engineering-pair.jpg"
                  alt="Senior engineers pairing on code and repository architecture in our workspace"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
                />
                <div className="absolute bottom-5 left-5 right-5 z-10">
                  <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-950/75 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium text-white">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full bg-blue-400 shrink-0"
                    />
                    <span>
                      Weekly working staging releases inside your Git repos
                    </span>
                  </div>
                </div>
              </div>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>

      {/* Part B — Core Services Asymmetric 4-Col Bento Grid */}
      <section
        id="core-services"
        aria-label="Core engineering practices"
        className="bg-transparent text-slate-950 py-12 sm:py-28 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-14">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700">
              Engineering Practices
            </div>

            <KineticHeading
              text="Website, Software, AI & Cloud Capabilities"
              highlight="AI & Cloud Capabilities"
              tone="light"
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
            />

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed [text-wrap:pretty]">
              Explore dedicated practices spanning customer portals, custom business software, multi-tenant SaaS, permission-scoped AI systems, and cloud infrastructure.
            </p>
          </div>

          <StaggerGroup className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 md:auto-rows-[280px] lg:auto-rows-[290px] -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {bentoServices.map((service, idx) => {
              const colSpan =
                BENTO_COL_SPAN_PATTERN[idx % BENTO_COL_SPAN_PATTERN.length];
              const isWide = colSpan === 2;

              return (
                <StaggerItem
                  key={service.id}
                  y={16}
                  className={`w-[80vw] max-w-[310px] h-[250px] md:w-auto md:max-w-none md:h-auto shrink-0 snap-center ${
                    isWide ? "lg:col-span-2" : "lg:col-span-1"
                  }`}
                >
                  <Link
                    href={service.href}
                    className="group relative h-full w-full rounded-[24px] overflow-hidden bg-slate-950 border border-slate-200/70 hover:border-slate-400 p-6 flex flex-col justify-between text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <Image
                      src={service.media.src}
                      alt={service.media.alt}
                      fill
                      sizes={
                        isWide
                          ? "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 50vw"
                          : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      }
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/55 to-slate-950/80"
                    />

                    {/* Top-left up to 2 capability pills */}
                    <div className="relative z-10 flex flex-wrap gap-1.5 max-w-full">
                      {service.capabilities.slice(0, 2).map((cap, capIdx) => (
                        <span
                          key={`${service.id}-cap-${capIdx}`}
                          className="inline-block max-w-full truncate px-2.5 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-md text-xs font-medium text-white"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>

                    {/* Bottom title, summary, and deliverables CTA */}
                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-xl sm:text-[22px] font-semibold tracking-tight text-white leading-snug line-clamp-2">
                        {service.title}
                      </h3>
                      <p className="text-sm text-slate-100 leading-relaxed line-clamp-2">
                        {service.description}
                      </p>
                      <div className="pt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-300 group-hover:text-white transition-colors">
                        <span>Explore deliverables</span>
                        <ArrowUpRight
                          className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>
    </>
  );
}

function StickyDeliveryProcess({
  processSteps,
  hasTopDivider,
}: {
  processSteps: ProcessStepContent[];
  hasTopDivider: boolean;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 65%"],
  });
  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div
      className={`${
        hasTopDivider ? "mt-10 pt-10 sm:mt-20 sm:pt-20 border-t border-slate-200/80 " : ""
      }grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start`}
    >
      <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
        <div className="space-y-4">
          <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-700">
            Delivery Process
          </div>

          <KineticHeading
            text="How Projects Move from Kickoff to Handover"
            highlight="to Handover"
            tone="light"
            className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
          />

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl [text-wrap:pretty]">
            Structured around weekly working builds, clear architectural checkpoints, and clean team handover rather than slide decks.
          </p>
        </div>

        <div>
          <Button
            href="/contact"
            variant="primary"
            size="md"
            icon={
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            }
          >
            Book a call
          </Button>
        </div>

        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-200/85 bg-slate-100">
          <Image
            src="/images/architecture-board.jpg"
            alt="Hand-drawn system architecture flow sketch and laptop on the studio conference table"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      <div className="lg:col-span-7 relative">
        <div ref={timelineRef} className="relative pl-14 sm:pl-16">
          {/* Static base vertical track */}
          <div
            aria-hidden="true"
            className="absolute left-[19px] top-6 bottom-6 w-[2px] rounded-full bg-slate-200"
          />

          {/* Scroll-linked vertical progress rail */}
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? { scaleY: 1 } : { scaleY: railScaleY }}
            className="absolute left-[19px] top-6 bottom-6 w-[2px] origin-top rounded-full bg-blue-600"
          />

          <div className="divide-y divide-slate-200/85">
            {processSteps.map((step, idx) => {
              const stepNumber = String(idx + 1).padStart(2, "0");
              return (
                <div
                  key={step.id || `${step.step}-${idx}`}
                  className="relative py-5 sm:py-7 first:pt-1 last:pb-1"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -left-14 sm:-left-16 top-7 first:top-1 w-10 h-10 rounded-full bg-white border-2 border-blue-600 text-slate-950 font-mono text-xs font-semibold tabular-nums flex items-center justify-center"
                    style={{ top: idx === 0 ? "0.25rem" : "1.75rem" }}
                  >
                    {stepNumber}
                  </div>

                  <div className="space-y-2">
                    {step.step && (
                      <p className="text-xs font-medium tracking-[0.01em] text-blue-700">
                        {step.step}
                      </p>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed [text-wrap:pretty]">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Engineering standards pillars + sticky scroll-linked delivery process timeline. */
export function StandardsAndStickyProcess({
  strategicPillars,
  processSteps,
}: {
  strategicPillars: StrategicPillarContent[];
  processSteps: ProcessStepContent[];
}) {
  if (strategicPillars.length === 0 && processSteps.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Engineering standards and delivery process"
      className="py-12 sm:py-28 bg-[#F7F8FA]/70 text-slate-950 overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        {strategicPillars.length > 0 && (
          <div className="space-y-8 sm:space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4">
              <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-700">
                Engineering Standards
              </div>

              <KineticHeading
                text="Engineering Standards Built Into Every Commit"
                highlight="Every Commit"
                tone="light"
                className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12] [text-wrap:balance]"
              />
            </div>

            <StaggerGroup className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {strategicPillars.map((pillar) => {
                const PillarIcon = getPillarIcon(pillar.icon);
                return (
                  <StaggerItem
                    key={pillar.id || pillar.title}
                    y={16}
                    className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-center"
                  >
                    <article className="h-full rounded-[24px] bg-white border border-slate-200/85 p-5 sm:p-7 flex flex-col justify-between gap-5 sm:gap-6 transition-colors duration-200 hover:border-blue-300">
                      <div className="space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                          <PillarIcon className="w-5 h-5" aria-hidden="true" />
                        </div>

                        <h3 className="font-display text-xl font-semibold tracking-tight text-slate-950">
                          {pillar.title}
                        </h3>

                        <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed [text-wrap:pretty]">
                          {pillar.description}
                        </p>
                      </div>

                      {pillar.bullet && (
                        <div>
                          <span className="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700">
                            {pillar.bullet}
                          </span>
                        </div>
                      )}
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        )}

        {processSteps.length > 0 && (
          <StickyDeliveryProcess
            processSteps={processSteps}
            hasTopDivider={strategicPillars.length > 0}
          />
        )}
      </div>
    </section>
  );
}
