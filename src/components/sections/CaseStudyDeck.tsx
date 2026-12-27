"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  PiCloudCheckDuotone,
  PiCpuDuotone,
  PiDeviceMobileCameraDuotone,
  PiGlobeDuotone,
} from "react-icons/pi";
import { KineticHeading } from "@/components/motion-primitives";
import Button from "@/components/ui/Button";
import { getCaseStudySlug } from "@/lib/seo-pillars";
import {
  DEFAULT_WORK_SECTION,
  type ProjectContent,
  type WorkSectionConfig,
} from "@/lib/site-defaults";

interface CaseStudyDeckProps {
  config?: WorkSectionConfig;
  projects: ProjectContent[];
}

interface CategoryVisualMeta {
  label: string;
  accent: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const CATEGORY_META: Record<ProjectContent["category"], CategoryVisualMeta> = {
  ai: {
    label: "AI & Automation",
    accent: "#2563eb",
    Icon: PiCpuDuotone,
  },
  web: {
    label: "Web Systems",
    accent: "#0f172a",
    Icon: PiGlobeDuotone,
  },
  cloud: {
    label: "Cloud & DevOps",
    accent: "#1e293b",
    Icon: PiCloudCheckDuotone,
  },
  mobile: {
    label: "Mobile & Offline Sync",
    accent: "#334155",
    Icon: PiDeviceMobileCameraDuotone,
  },
};

function parseMetricCallout(
  metrics: string,
  tags: string[]
): { value: string; label: string; isCompactValue: boolean } {
  const clean = (metrics || "").trim();
  if (!clean) {
    return {
      value: "Production Release",
      label: tags.slice(0, 3).join(" · "),
      isCompactValue: false,
    };
  }

  const separatorMatch = clean.match(/^(.+?)\s+(?:—|·|:)\s+(.+)$/);
  if (separatorMatch) {
    const value = separatorMatch[1].trim();
    return {
      value,
      label: separatorMatch[2].trim(),
      isCompactValue: value.length <= 18,
    };
  }

  const numericLeadMatch = clean.match(
    /^([~<>+-]?\d[\d.,/%xX+]*\s?(?:ms|s|x|k|M|%)?)\s+(.+)$/
  );
  if (numericLeadMatch) {
    const value = numericLeadMatch[1].trim();
    return {
      value,
      label: numericLeadMatch[2].trim(),
      isCompactValue: value.length <= 18,
    };
  }

  return {
    value: clean,
    label: tags.slice(0, 3).join(" · ") || "Verified engineering outcome",
    isCompactValue: clean.length <= 18,
  };
}

function CaseStudyCard({
  project,
  cardCtaText,
  fillHeight = false,
}: {
  project: ProjectContent;
  cardCtaText: string;
  fillHeight?: boolean;
}) {
  const meta = CATEGORY_META[project.category] ?? CATEGORY_META.web;
  const CategoryIcon = meta.Icon;
  const callout = parseMetricCallout(project.metrics, project.tags);
  const href = `/work/${getCaseStudySlug(project)}`;

  return (
    <article
      className={`bg-white text-slate-950 rounded-[28px] border border-white/15 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.8)] grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)] p-3 gap-0 lg:gap-8 xl:gap-10 overflow-hidden ${
        fillHeight ? "h-full" : ""
      }`}
    >
      <div className="lg:col-span-6 relative min-h-0 rounded-[20px] bg-slate-100 overflow-hidden aspect-[16/10] lg:aspect-auto lg:h-full">
        <Image
          src={project.image || "/projects/regulatory-search.jpg"}
          alt={project.title}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      <div className="lg:col-span-6 min-h-0 p-4 sm:p-5 xl:p-6 flex flex-col justify-between gap-3">
        <div className="space-y-2.5 sm:space-y-3">
          <div
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full text-white flex items-center justify-center shrink-0 shadow-[0_12px_24px_-10px_rgba(15,23,42,0.35)]"
            style={{ backgroundColor: meta.accent }}
            aria-hidden="true"
          >
            <CategoryIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>

          <div className="space-y-1">
            <h3 className="font-display text-xl sm:text-2xl xl:text-[28px] font-semibold text-slate-950 tracking-tight leading-[1.15]">
              {project.title}
            </h3>
            <div className="text-xs sm:text-sm font-medium text-slate-600">
              {meta.label}
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl line-clamp-2 sm:line-clamp-3">
            {project.description}
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="min-w-0 space-y-0.5">
            <div
              className={`font-display font-semibold text-slate-950 tracking-tight tabular-nums ${
                callout.isCompactValue
                  ? "text-2xl sm:text-3xl leading-none"
                  : "text-lg sm:text-xl leading-snug line-clamp-2"
              }`}
            >
              {callout.value}
            </div>
            {callout.label && (
              <div className="text-xs sm:text-sm font-medium text-slate-600 truncate">
                {callout.label}
              </div>
            )}
          </div>

          <Button
            href={href}
            variant="primary"
            size="sm"
            icon={
              <ArrowUpRight
                className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            }
          >
            {cardCtaText}
          </Button>
        </div>
      </div>
    </article>
  );
}

function DeckCard({
  project,
  index,
  total,
  progress,
  cardCtaText,
}: {
  project: ProjectContent;
  index: number;
  total: number;
  progress: MotionValue<number>;
  cardCtaText: string;
}) {
  const inputRange = [
    index - 5,
    index - 4,
    index - 3,
    index - 2,
    index - 1,
    index,
    index + 0.72,
    index + 0.82,
    index + 1,
  ];

  const y = useTransform(
    progress,
    inputRange,
    [72, 72, 58, 42, 22, 0, -460.8, -524.8, -640]
  );
  const rotateX = useTransform(
    progress,
    inputRange,
    [11, 11, 9, 7, 4, 0, 19.44, 22.14, 27]
  );
  const scale = useTransform(
    progress,
    inputRange,
    [0.76, 0.76, 0.82, 0.88, 0.94, 1, 0.9712, 0.9672, 0.96]
  );
  const opacity = useTransform(progress, inputRange, [0, 1, 1, 1, 1, 1, 1, 0, 0]);
  const pointerEvents = useTransform(progress, (p) => {
    const d = index - p;
    return d >= -0.45 && d < 0.55 ? "auto" : "none";
  });
  const visibility = useTransform(opacity, (o) =>
    o <= 0.01 ? "hidden" : "visible"
  );

  return (
    <motion.div
      className="absolute inset-0 will-change-transform"
      style={{
        zIndex: total - index,
        transformOrigin: "50% 100%",
        y,
        rotateX,
        scale,
        opacity,
        pointerEvents,
        visibility,
      }}
    >
      <CaseStudyCard project={project} cardCtaText={cardCtaText} fillHeight />
    </motion.div>
  );
}

/**
 * Sticky 3D upward-peel featured case study deck modeled after Orbix Studio's
 * Featured Case Studies stage, gracefully falling back to a clean vertical stack
 * on mobile viewports and when reduced motion is preferred.
 */
export default function CaseStudyDeck({ config, projects }: CaseStudyDeckProps) {
  const cfg = config ?? DEFAULT_WORK_SECTION;
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const activeProgress = useTransform(
    scrollYProgress,
    [0, 1],
    [0, Math.max(0, projects.length - 1)]
  );

  if (cfg.enabled === false || projects.length === 0) {
    return null;
  }

  const cardCtaText = cfg.cardCtaText || DEFAULT_WORK_SECTION.cardCtaText;
  const spacerHeightVh = Math.max(
    160,
    Math.min(480, Math.max(1, projects.length) * cfg.trackScrollPerCardVh)
  );

  return (
    <section
      id="work"
      aria-label="Featured case studies"
      className="relative bg-[#060913] text-white py-14 sm:py-24 overflow-x-clip"
    >
      <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        <div className="text-center max-w-3xl mx-auto space-y-3 sm:space-y-4 pb-8 sm:pb-16">
          <KineticHeading
            text={cfg.headline}
            highlight={cfg.gradientHighlight}
            tone="dark"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-white leading-[1.12]"
          />
          {cfg.subtitle && (
            <p className="text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
              {cfg.subtitle}
            </p>
          )}
          <div className="pt-2 flex justify-center">
            <Button
              href={cfg.ctaHref || DEFAULT_WORK_SECTION.ctaHref}
              variant="inverted"
              size="md"
              icon={
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              }
            >
              {cfg.ctaText || DEFAULT_WORK_SECTION.ctaText}
            </Button>
          </div>
        </div>

        {/* Desktop lg+ Sticky 3D Upward-Peel Deck */}
        {!prefersReduced && (
          <div
            ref={trackRef}
            className="hidden lg:block relative"
            style={{ height: `${spacerHeightVh}vh` }}
          >
            <div className="lg:sticky lg:top-[84px] h-[540px] xl:h-[550px] flex items-start justify-center">
              <div
                className="relative z-10 w-full max-w-[1120px] mx-auto h-[490px] xl:h-[500px]"
                style={{ perspective: "1200px" }}
              >
                {projects.map((project, idx) => (
                  <DeckCard
                    key={`${project.id || "case-study"}-${idx}`}
                    project={project}
                    index={idx}
                    total={projects.length}
                    progress={activeProgress}
                    cardCtaText={cardCtaText}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Mobile <lg Horizontal Swipe Deck & Reduced-Motion Stack */}
        {!prefersReduced && (
          <p className="lg:hidden text-xs font-mono tracking-[0.01em] text-slate-300 pb-2.5">
            Swipe case studies &rarr;
          </p>
        )}
        <div
          className={
            prefersReduced
              ? "w-full flex flex-col gap-6"
              : "lg:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 -mx-6 px-6 sm:-mx-10 sm:px-10 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          }
        >
          {projects.map((project, idx) => (
            <div
              key={`${project.id || "case-study-stack"}-${idx}`}
              className={prefersReduced ? "" : "w-[85vw] max-w-[340px] md:w-[460px] shrink-0 snap-center"}
            >
              <CaseStudyCard
                project={project}
                cardCtaText={cardCtaText}
                fillHeight={!prefersReduced}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
