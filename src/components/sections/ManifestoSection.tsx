"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  PiClockCountdownDuotone as Clock,
  PiCodeBlockDuotone as Code2,
  PiCpuDuotone as Cpu,
  PiShieldCheckDuotone as ShieldCheck,
} from "react-icons/pi";
import {
  DEFAULT_MANIFESTO,
  type ManifestoBadgeTone,
  type ManifestoSectionConfig,
} from "@/lib/site-defaults";

interface ManifestoSectionProps {
  config?: ManifestoSectionConfig;
}

const BADGE_STYLE_BY_TONE: Record<ManifestoBadgeTone, string> = {
  cobalt: "bg-blue-600 text-white shadow-sm",
  indigo: "bg-slate-800 text-white shadow-sm",
  slate: "bg-slate-900 text-white shadow-sm",
};

const BADGE_SLOTS = [
  "top-[-18px] right-[4%] md:right-[8%] lg:right-[10%]",
  "top-[-18px] left-[4%] md:left-[8%] lg:left-[10%]",
  "bottom-[-16px] left-1/2 -translate-x-1/2",
  "bottom-[-16px] right-[8%]",
];

const BENCHMARK_ICONS = [Cpu, ShieldCheck, Clock, Code2, Cpu, ShieldCheck];

function ScrubWord({
  word,
  index,
  total,
  progress,
  reducedMotion,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const start = 0.04 + (index / Math.max(total, 1)) * 0.44;
  const mid = start + 0.06;
  const end = Math.min(0.64, start + 0.14);

  const color = useTransform(
    progress,
    [start, mid, end],
    ["rgba(15, 23, 42, 0.2)", "rgb(29, 78, 216)", "rgb(2, 6, 23)"]
  );

  if (reducedMotion) {
    return <span className="inline-block text-slate-950">{word}</span>;
  }

  return (
    <motion.span style={{ color }} className="inline-block">
      {word}
    </motion.span>
  );
}

function CountUpMetric({
  value,
  active,
  reducedMotion,
}: {
  value: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  const parsed = useMemo(() => {
    const match = value.match(/^([^0-9-]*)(-?\d+(?:\.\d+)?)(.*)$/);
    if (!match) return null;
    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const decimals = (numStr.split(".")[1] || "").length;
    return { prefix, target, decimals, suffix };
  }, [value]);

  const [display, setDisplay] = useState(value);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    if (!active || reducedMotion || !parsed || animatedOnceRef.current) return;
    animatedOnceRef.current = true;

    let rafId = 0;
    const duration = 900;
    const startTs = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = (parsed.target * eased).toFixed(parsed.decimals);
      setDisplay(`${parsed.prefix}${current}${parsed.suffix}`);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion, parsed, value]);

  if (!active || reducedMotion || !parsed) {
    return <>{value}</>;
  }

  return <>{display}</>;
}

/** Sticky scroll-scrubbed editorial manifesto with floating badges and animated benchmark strip. */
export default function ManifestoSection({ config }: ManifestoSectionProps) {
  const cfg = config ?? DEFAULT_MANIFESTO;
  const containerRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<HTMLDivElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [metricsVisible, setMetricsVisible] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: isDesktop ? ["start start", "end end"] : ["start 0.88", "center 0.35"],
  });

  useEffect(() => {
    const el = metricsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setMetricsVisible(true);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (cfg.enabled === false) return null;

  const words = cfg.statement.trim().split(/\s+/).filter(Boolean);
  const pinHeight = `${cfg.pinScrollHeightVh}vh`;

  return (
    <section
      id="manifesto"
      aria-label="Engineering manifesto and platform benchmarks"
      className="relative bg-white text-slate-950"
    >
      <div
        ref={containerRef}
        className="relative"
        style={{
          ["--manifesto-pin-h" as string]: pinHeight,
        }}
      >
        <div className="lg:min-h-[var(--manifesto-pin-h)]">
          <div className="lg:sticky lg:top-0 lg:min-h-[100svh] flex flex-col justify-center py-12 sm:py-24 lg:py-16">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10 sm:space-y-20">
              {/* Scrubbed Manifesto Statement + Tilted Floating Pills */}
              <div className="relative w-full py-6 sm:py-8">
                <h2
                  aria-label={cfg.statement}
                  className="font-display text-2xl sm:text-4xl lg:text-[44px] xl:text-[50px] font-semibold tracking-tight leading-[1.24] text-center text-slate-950 [text-wrap:balance] max-w-[38ch] mx-auto"
                >
                  {words.map((word, idx) => (
                    <React.Fragment key={`${idx}-${word}`}>
                      <ScrubWord
                        word={word}
                        index={idx}
                        total={words.length}
                        progress={scrollYProgress}
                        reducedMotion={prefersReduced}
                      />
                      {idx < words.length - 1 ? " " : null}
                    </React.Fragment>
                  ))}
                </h2>

                {cfg.showBadges &&
                  cfg.badges.map((badge, i) => (
                    <ManifestoFloatingBadge
                      key={badge.id || i}
                      badge={badge}
                      slotClass={BADGE_SLOTS[i % BADGE_SLOTS.length]}
                      index={i}
                      progress={scrollYProgress}
                      reducedMotion={prefersReduced}
                    />
                  ))}
              </div>

              {/* 4-Column Laurel Benchmark Strip */}
              {cfg.showMetrics && cfg.metrics.length > 0 && (
                <div
                  ref={metricsRef}
                  className="border-t border-slate-200/80 pt-10 sm:pt-12"
                >
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-0 sm:divide-x divide-slate-200/80">
                    {cfg.metrics.map((metric, idx) => {
                      const Icon = BENCHMARK_ICONS[idx % BENCHMARK_ICONS.length];
                      return (
                        <div
                          key={metric.id || idx}
                          className="flex flex-col items-center text-center px-3 sm:px-6"
                        >
                          <div className="w-10 h-10 rounded-xl bg-blue-50/90 border border-blue-200/70 flex items-center justify-center text-blue-600 mb-3 shadow-xs">
                            <Icon className="w-5 h-5" aria-hidden="true" />
                          </div>

                          <div className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 tabular-nums">
                            <CountUpMetric
                              value={metric.value}
                              active={metricsVisible}
                              reducedMotion={prefersReduced}
                            />
                          </div>
                          <div className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
                            {metric.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ManifestoFloatingBadge({
  badge,
  slotClass,
  index,
  progress,
  reducedMotion,
}: {
  badge: { text: string; tone: ManifestoBadgeTone; rotateDeg: number };
  slotClass: string;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const triggerAt = 0.12 + index * 0.14;
  const opacity = useTransform(progress, [triggerAt, triggerAt + 0.14], [0, 1]);
  const scale = useTransform(progress, [triggerAt, triggerAt + 0.14], [0.76, 1]);
  const y = useTransform(progress, [triggerAt, triggerAt + 0.14], [14, 0]);

  return (
    <motion.span
      aria-hidden="true"
      style={
        reducedMotion
          ? { rotate: `${badge.rotateDeg}deg` }
          : { opacity, scale, y, rotate: `${badge.rotateDeg}deg` }
      }
      className={`hidden md:inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold select-none pointer-events-none absolute z-10 ${slotClass} ${
        BADGE_STYLE_BY_TONE[badge.tone]
      }`}
    >
      {badge.text}
    </motion.span>
  );
}
