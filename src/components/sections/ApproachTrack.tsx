"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  PiCheckCircleDuotone as CheckCircle2,
  PiGitPullRequestDuotone as GitPullRequest,
  PiPulseDuotone as Activity,
  PiShieldCheckDuotone as ShieldCheck,
} from "react-icons/pi";
import { KineticHeading } from "@/components/motion-primitives";
import {
  DEFAULT_APPROACH,
  type ApproachCardItem,
  type ApproachSectionConfig,
} from "@/lib/site-defaults";

interface ApproachTrackProps {
  config?: ApproachSectionConfig;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function ApproachCardWidget({
  card,
  inView,
  reducedMotion,
}: {
  card: ApproachCardItem;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const isLight = card.theme === "light";

  if (card.visualKind === "timeline") {
    return (
      <div
        className={`rounded-2xl p-5 sm:p-6 border ${
          isLight
            ? "bg-slate-50 border-slate-200/80 text-slate-900"
            : "bg-slate-900/80 border-slate-800 text-white"
        }`}
      >
        <div className="flex items-center justify-between text-xs font-medium mb-4">
          <span className={isLight ? "text-slate-600" : "text-slate-300"}>
            Delivery Velocity
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" aria-hidden="true" />
            {card.badgeText}
          </span>
        </div>

        <svg
          viewBox="0 0 360 118"
          className="w-full h-24 overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M 14 96 C 85 92, 130 72, 196 52 C 254 34, 305 22, 344 16"
            fill="none"
            stroke={isLight ? "#cbd5e1" : "#1e293b"}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <motion.path
            d="M 14 96 C 85 92, 130 72, 196 52 C 254 34, 305 22, 344 16"
            fill="none"
            stroke="#2563eb"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: reducedMotion ? 1 : 0.15 }}
            animate={{ pathLength: inView || reducedMotion ? 1 : 0.15 }}
            transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1] }}
          />
          {[
            { cx: 14, cy: 96, label: "Spec" },
            { cx: 128, cy: 74, label: "Schema" },
            { cx: 242, cy: 38, label: "Staging" },
            { cx: 344, cy: 16, label: "Prod" },
          ].map((pt, idx) => (
            <g key={pt.label}>
              <circle
                cx={pt.cx}
                cy={pt.cy}
                r={idx === 3 ? 6 : 4.5}
                fill={idx === 3 ? "#2563eb" : isLight ? "#ffffff" : "#0f172a"}
                stroke="#2563eb"
                strokeWidth="2"
              />
              <text
                x={pt.cx}
                y={pt.cy + 16}
                textAnchor={idx === 3 ? "end" : idx === 0 ? "start" : "middle"}
                className={`text-[11px] font-mono font-medium ${
                  isLight ? "fill-slate-600" : "fill-slate-300"
                }`}
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>

        <div
          className={`mt-4 pt-3 border-t flex items-baseline justify-between ${
            isLight ? "border-slate-200/70" : "border-slate-800/80"
          }`}
        >
          <span className="font-display text-2xl font-semibold tracking-tight tabular-nums">
            {card.metricValue}
          </span>
          <span className={`text-xs sm:text-sm ${isLight ? "text-slate-600" : "text-slate-300"}`}>
            {card.metricLabel}
          </span>
        </div>
      </div>
    );
  }

  if (card.visualKind === "repo") {
    return (
      <div className="relative pt-3">
        <div
          className={`mx-4 h-4 rounded-t-xl border ${
            isLight
              ? "bg-slate-200/70 border-slate-300/70"
              : "bg-slate-800/50 border-slate-700/60"
          }`}
        />
        <div
          className={`mx-2 h-4 rounded-t-xl border ${
            isLight
              ? "bg-slate-100 border-slate-200"
              : "bg-slate-800/80 border-slate-700/80"
          }`}
        />
        <motion.div
          initial={reducedMotion ? { y: 0 } : { y: 12 }}
          animate={inView || reducedMotion ? { y: 0 } : { y: 12 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`rounded-2xl p-5 border ${
            isLight
              ? "bg-slate-50 border-slate-200 text-slate-900"
              : "bg-slate-900/95 border-slate-700/80 text-white"
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold">
              <GitPullRequest className="w-4 h-4 text-blue-400" aria-hidden="true" />
              <span>PR #142 · Core Schema &amp; Index Cutover</span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-blue-300 bg-blue-500/15 border border-blue-400/25 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400" aria-hidden="true" />
              CI Pass
            </span>
          </div>

          <div
            className={`text-xs sm:text-sm leading-relaxed mb-4 ${
              isLight ? "text-slate-600" : "text-slate-200"
            }`}
          >
            Authored directly inside client repository with typed contracts, automated migrations, and zero intermediate wrappers.
          </div>

          <div
            className={`flex items-center justify-between pt-3 border-t ${
              isLight ? "border-slate-200" : "border-slate-800/80"
            }`}
          >
            <div className="flex items-center -space-x-2">
              {["PR", "AK", "SV"].map((init, i) => (
                <span
                  key={init}
                  className={`w-7 h-7 rounded-full border-2 text-xs font-semibold flex items-center justify-center ${
                    i === 0
                      ? "bg-blue-600 text-white border-slate-900"
                      : "bg-slate-800 text-slate-100 border-slate-900"
                  }`}
                >
                  {init}
                </span>
              ))}
            </div>
            <div className="text-right">
              <div className="font-display text-lg font-semibold tracking-tight tabular-nums">
                {card.metricValue}
              </div>
              <div className={`text-xs ${isLight ? "text-slate-600" : "text-slate-300"}`}>
                {card.metricLabel}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (card.visualKind === "cursors") {
    return (
      <div
        className={`relative rounded-2xl p-5 border overflow-hidden min-h-[188px] flex flex-col justify-between ${
          isLight
            ? "bg-slate-50 border-slate-200 text-slate-900"
            : "bg-slate-900/90 border-slate-800 text-white"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(148,163,184,0.22) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <div
          className={`flex items-center justify-between text-xs font-mono ${
            isLight ? "text-slate-600" : "text-slate-300"
          }`}
        >
          <span>Shared topology board</span>
          <span className={isLight ? "text-blue-600 font-semibold" : "text-blue-300 font-semibold"}>
            {card.badgeText}
          </span>
        </div>

        {/* Dedicated Non-Overlapping Collaborator Lane */}
        <div
          aria-hidden="true"
          className="flex flex-wrap items-center justify-between gap-2 pt-3"
        >
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-sm">
            Architect
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-sm border border-slate-700">
            Backend Lead
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-blue-300 text-xs font-semibold shadow-sm border border-blue-400/30">
            Cloud / AI
          </span>
        </div>

        {/* Central mock node grid */}
        <div className="my-3 grid grid-cols-3 gap-2.5 relative z-0">
          {["API Gateway", "RAG Engine", "Telemetry"].map((node) => (
            <div
              key={node}
              className={`px-2.5 py-2 rounded-xl border text-xs font-semibold text-center ${
                isLight
                  ? "bg-white border-slate-200 text-slate-800 shadow-2xs"
                  : "bg-slate-950 border-slate-700 text-slate-200"
              }`}
            >
              {node}
            </div>
          ))}
        </div>

        <div
          className={`flex items-baseline justify-between pt-2 border-t ${
            isLight ? "border-slate-200/70" : "border-slate-800/80"
          }`}
        >
          <span className="font-display text-lg font-semibold tabular-nums">{card.metricValue}</span>
          <span className={`text-xs sm:text-sm ${isLight ? "text-slate-600" : "text-slate-300"}`}>
            {card.metricLabel}
          </span>
        </div>
      </div>
    );
  }

  // Default / chart visualKind
  const barHeights = [34, 52, 68, 86, 100];
  const years = ["Q1", "Q2", "Q3", "Q4", "Target"];

  return (
    <div
      className={`rounded-2xl p-5 sm:p-6 border ${
        isLight
          ? "bg-slate-50 border-slate-200 text-slate-900"
          : "bg-slate-900/95 border-slate-800 text-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-5">
        <div>
          <div className="font-display text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-blue-400">
            {card.metricValue}
          </div>
          <div className={`text-xs sm:text-sm mt-0.5 ${isLight ? "text-slate-600" : "text-slate-300"}`}>
            {card.metricLabel}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">
          <Activity className="w-3 h-3" aria-hidden="true" />
          {card.badgeText}
        </span>
      </div>

      <div className="grid grid-cols-5 items-end gap-2.5 h-24 pt-2">
        {barHeights.map((pct, i) => (
          <div key={years[i]} className="flex flex-col items-center gap-1.5 h-full justify-end">
            <motion.div
              initial={{ height: reducedMotion ? `${pct}%` : "18%" }}
              animate={{ height: inView || reducedMotion ? `${pct}%` : "18%" }}
              transition={{
                duration: 0.75,
                delay: reducedMotion ? 0 : i * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`w-full rounded-t-lg ${
                i === barHeights.length - 1
                  ? "bg-blue-600"
                  : "bg-slate-800 border border-slate-700"
              }`}
            />
            <span className={`text-xs font-mono ${isLight ? "text-slate-600" : "text-slate-300"}`}>
              {years[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ApproachCard({
  card,
  inView,
  reducedMotion,
  stacked = false,
}: {
  card: ApproachCardItem;
  inView: boolean;
  reducedMotion: boolean;
  stacked?: boolean;
}) {
  const isLight = card.theme === "light";

  return (
    <article
      className={`ft-notched-card shrink-0 w-full ${
        stacked
          ? "h-full"
          : "lg:w-[490px] xl:w-[530px] lg:h-[460px] xl:h-[490px]"
      } p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-4 sm:gap-5 ${
        isLight
          ? "bg-white text-slate-950 shadow-[0_32px_90px_-32px_rgba(0,0,0,0.65)]"
          : "bg-[#0b1220] text-white border border-slate-800/90"
      }`}
    >
      {/* Signature Architectural Side Notches matching Obsidian section background */}
      {isLight && (
        <>
          <span aria-hidden="true" className="hidden lg:block ft-notched-side -left-2 top-16" />
          <span aria-hidden="true" className="hidden lg:block ft-notched-side -left-2 bottom-16" />
          <span aria-hidden="true" className="hidden lg:block ft-notched-side -right-2 top-16" />
          <span aria-hidden="true" className="hidden lg:block ft-notched-side -right-2 bottom-16" />
        </>
      )}

      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium tracking-[0.01em] px-2.5 py-1 rounded-full ${
              isLight
                ? "bg-slate-100 text-slate-700"
                : "bg-slate-900 border border-slate-800 text-blue-400"
            }`}
          >
            {isLight ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" aria-hidden="true" />
            )}
            <span>{card.badgeText}</span>
          </span>
        </div>

        <h3
          className={`font-display text-2xl sm:text-3xl lg:text-[28px] xl:text-[30px] font-semibold tracking-tight leading-[1.15] ${
            isLight ? "text-slate-950" : "text-white"
          }`}
        >
          {card.title}
        </h3>

        <p
          className={`text-base leading-relaxed ${
            isLight ? "text-slate-600" : "text-slate-200"
          }`}
        >
          {card.subtitle}
        </p>
      </div>

      <ApproachCardWidget
        card={card}
        inView={inView}
        reducedMotion={reducedMotion}
      />
    </article>
  );
}

/** Obsidian sticky horizontal scroll-driven track with notched light/dark architectural cards. */
export default function ApproachTrack({ config }: ApproachTrackProps) {
  const cfg = config ?? DEFAULT_APPROACH;
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [stageWidth, setStageWidth] = useState(1440);
  const [maxShiftPx, setMaxShiftPx] = useState(1400);
  const [isDesktop, setIsDesktop] = useState(false);
  const [cardsActive, setCardsActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const measure = () => {
      const desktop =
        typeof window !== "undefined" ? window.innerWidth >= 1024 : false;
      const width = stage.clientWidth || 1440;
      const shift = Math.max(0, track.scrollWidth - stage.clientWidth + 96);
      setIsDesktop(desktop);
      setStageWidth(width);
      setMaxShiftPx(shift);
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(track);
    return () => ro.disconnect();
  }, [cfg.cards.length, prefersReduced]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setCardsActive(true);
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const scrollChoreographyActive = isDesktop && !prefersReduced;

  const underlayScale = useTransform(scrollYProgress, [0, 0.2, 0.44], [1, 1, 0.84]);
  const underlayOpacity = useTransform(scrollYProgress, [0, 0.2, 0.44], [1, 1, 0.14]);
  const trackX = useTransform(
    scrollYProgress,
    [0, 0.22, 0.96],
    [stageWidth + 80, stageWidth + 80, -maxShiftPx]
  );

  // Scroll-scrubbed 0 -> 0.16 intro color sweep
  const eyebrowColor = useTransform(scrollYProgress, [0, 0.16], ["#60a5fa", "#93c5fd"]);
  const headingColor = useTransform(scrollYProgress, [0, 0.16], ["#e0f2fe", "#ffffff"]);
  const subtitleColor = useTransform(scrollYProgress, [0, 0.16], ["#cbd5e1", "#e2e8f0"]);

  if (cfg.enabled === false) return null;

  return (
    <section
      id="approach"
      aria-label="Engineering delivery approach"
      className="relative bg-[#020617] text-white"
    >
      {/* Desktop Sticky Scroll Stage */}
      <div
        ref={sectionRef}
        className="relative"
        style={{
          ["--approach-track-h" as string]: `${cfg.trackScrollVh}vh`,
        }}
      >
        <div className={prefersReduced ? "" : "lg:min-h-[var(--approach-track-h)]"}>
          <div
            ref={stageRef}
            className={
              prefersReduced
                ? "relative overflow-hidden py-12 sm:py-20 lg:py-24 flex flex-col justify-center"
                : "relative lg:sticky lg:top-0 lg:h-[100svh] overflow-hidden py-12 sm:py-20 lg:py-0 flex flex-col justify-center"
            }
          >
            {/* Background Monumental Underlay */}
            <motion.div
              style={
                scrollChoreographyActive
                  ? { scale: underlayScale, opacity: underlayOpacity }
                  : undefined
              }
              className={
                prefersReduced
                  ? "relative z-10 flex items-center justify-center px-6 sm:px-10 lg:px-14 pb-8 sm:pb-12"
                  : "relative z-10 lg:z-0 lg:absolute lg:inset-0 flex items-center justify-center pointer-events-none px-6 sm:px-10 lg:px-14 pb-7 lg:pb-0"
              }
            >
              <div className="max-w-3xl text-center space-y-4">
                {cfg.eyebrow && (
                  <motion.p
                    style={scrollChoreographyActive ? { color: eyebrowColor } : undefined}
                    className="text-xs font-mono font-medium tracking-[0.01em] text-blue-400"
                  >
                    {cfg.eyebrow}
                  </motion.p>
                )}
                <motion.div
                  style={scrollChoreographyActive ? { color: headingColor } : undefined}
                  className="text-white"
                >
                  <KineticHeading
                    text={cfg.headline}
                    highlight={cfg.gradientHighlight}
                    tone="dark"
                    className="font-display text-3xl sm:text-5xl lg:text-[52px] font-semibold tracking-tight leading-[1.08]"
                  />
                </motion.div>
                {cfg.subtitle && (
                  <motion.p
                    style={scrollChoreographyActive ? { color: subtitleColor } : undefined}
                    className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed"
                  >
                    {cfg.subtitle}
                  </motion.p>
                )}
              </div>
            </motion.div>

            {/* Horizontal Sliding Track on Desktop; Clean Responsive Grid on Mobile/Reduced Motion */}
            <motion.div
              ref={trackRef}
              style={prefersReduced ? undefined : { x: trackX }}
              className={
                prefersReduced
                  ? "hidden"
                  : "hidden lg:flex items-center gap-8 px-14 will-change-transform relative z-10"
              }
            >
              {cfg.cards.map((card, i) => (
                <ApproachCard
                  key={card.id || i}
                  card={card}
                  inView={cardsActive}
                  reducedMotion={prefersReduced}
                />
              ))}
            </motion.div>

            <p className="lg:hidden px-6 sm:px-10 pb-2 text-xs font-mono tracking-[0.01em] text-slate-300 relative z-10">
              Swipe cards &rarr;
            </p>
            <div
              className={
                prefersReduced
                  ? "max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 relative z-10"
                  : "lg:hidden flex overflow-x-auto snap-x snap-mandatory gap-4 px-6 sm:px-10 pb-3 relative z-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              }
            >
              {cfg.cards.map((card, i) => (
                <div
                  key={card.id || i}
                  className={prefersReduced ? "" : "w-[84vw] max-w-[335px] md:w-[360px] shrink-0 snap-center"}
                >
                  <ApproachCard
                    card={card}
                    inView={cardsActive}
                    reducedMotion={prefersReduced}
                    stacked
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
