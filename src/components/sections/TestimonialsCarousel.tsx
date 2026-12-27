"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { EASE_ARCHITECTURAL, KineticHeading } from "@/components/motion-primitives";
import {
  DEFAULT_TESTIMONIALS_SECTION,
  type TestimonialContent,
  type TestimonialsSectionConfig,
} from "@/lib/site-defaults";

interface TestimonialsCarouselProps {
  config?: TestimonialsSectionConfig;
  testimonials: TestimonialContent[];
}

/** Spotlight review carousel with 5-star ratings and dual engineering KPI outcome footers. */
export default function TestimonialsCarousel({
  config,
  testimonials,
}: TestimonialsCarouselProps) {
  const cfg = config ?? DEFAULT_TESTIMONIALS_SECTION;
  const prefersReduced = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const count = testimonials.length;
  const safeIdx = count > 0 ? ((index % count) + count) % count : 0;
  const current = testimonials[safeIdx];

  useEffect(() => {
    if (!cfg.autoplay || count <= 1 || paused || prefersReduced) return;
    const ms = Math.max(3000, cfg.autoplayIntervalSec * 1000);
    const id = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, ms);
    return () => window.clearInterval(id);
  }, [cfg.autoplay, cfg.autoplayIntervalSec, count, paused, prefersReduced]);

  if (cfg.enabled === false || count === 0 || !current) return null;

  const go = (delta: number) => {
    setDirection(delta);
    setIndex((prev) => ((prev + delta) % count + count) % count);
  };

  const initials = current.author
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0] || "")
    .join("")
    .toUpperCase();

  const rating = Math.min(5, Math.max(1, Math.round(current.rating ?? 5)));
  const hasMetrics = Boolean(current.metricOneValue || current.metricTwoValue);

  return (
    <section
      id="testimonials"
      aria-label="Client testimonials"
      className="py-12 sm:py-26 bg-slate-50/60"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10 sm:space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <KineticHeading
            text={cfg.headline}
            highlight={cfg.gradientHighlight}
            tone="light"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
          />
          {cfg.subtitle && (
            <p className="text-base text-slate-600 max-w-xl mx-auto">
              {cfg.subtitle}
            </p>
          )}
        </div>

        <div className="relative w-full flex items-center gap-4 sm:gap-6 lg:gap-8">
          {/* Desktop Prev Arrow */}
          {count > 1 && (
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="hidden md:flex w-11 h-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 shadow-xs items-center justify-center text-slate-700 hover:text-slate-950 transition-[color,border-color,transform] duration-200 active:scale-95 shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          {/* Main Spotlight Card */}
          <div className="flex-1 rounded-[28px] bg-white border border-slate-200/80 shadow-[0_24px_64px_-28px_rgba(15,23,42,0.12)] p-6 sm:p-10 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id || safeIdx}
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, x: direction * 24 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, x: -direction * 24 }
                }
                transition={{ duration: 0.34, ease: EASE_ARCHITECTURAL }}
                className={
                  hasMetrics
                    ? "grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
                    : "space-y-5"
                }
              >
                <div className={hasMetrics ? "lg:col-span-8 space-y-5" : "space-y-5"}>
                  {/* Header: Avatar + Identity + Star Rating */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-12 h-12 rounded-full bg-slate-200 text-slate-800 font-display font-semibold text-sm flex items-center justify-center overflow-hidden border border-slate-200 shrink-0">
                        {current.avatar ? (
                          <Image
                            src={current.avatar}
                            alt={current.author}
                            fill
                            priority
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <span>{initials || "FT"}</span>
                        )}
                      </div>
                      <div>
                        <div className="text-base font-semibold text-slate-950">
                          {current.author}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-600">
                          {[current.role, current.company].filter(Boolean).join(", ")}
                        </div>
                      </div>
                    </div>

                    <div
                      className="inline-flex items-center gap-2"
                      aria-label={`${rating} out of 5 rating`}
                    >
                      <span className="text-xs font-semibold tabular-nums text-slate-700">
                        {rating}/5
                      </span>
                      <div className="flex items-center gap-0.5 text-slate-900">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rating ? "fill-slate-900 text-slate-900" : "text-slate-200"
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Editorial Quote */}
                  <blockquote className="text-lg sm:text-2xl lg:text-[23px] xl:text-[25px] font-medium text-slate-900 leading-[1.4] tracking-tight max-w-3xl">
                    &ldquo;{current.quote}&rdquo;
                  </blockquote>
                </div>

                {/* Dual Engineering KPI Footer / Sidebar */}
                {hasMetrics && (
                  <div className="lg:col-span-4 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 lg:pl-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                    {current.metricOneValue && (
                      <div>
                        <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-950 tabular-nums">
                          {current.metricOneValue}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          {current.metricOneLabel}
                        </div>
                      </div>
                    )}
                    {current.metricTwoValue && (
                      <div>
                        <div className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-slate-950 tabular-nums">
                          {current.metricTwoValue}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          {current.metricTwoLabel}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Next Arrow */}
          {count > 1 && (
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="hidden md:flex w-11 h-11 rounded-full bg-white border border-slate-200 hover:border-slate-300 shadow-xs items-center justify-center text-slate-700 hover:text-slate-950 transition-[color,border-color,transform] duration-200 active:scale-95 shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mobile Nav + Progress Dots */}
        {count > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial mobile"
              className="md:hidden w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id || idx}
                  type="button"
                  onClick={() => {
                    setDirection(idx > safeIdx ? 1 : -1);
                    setIndex(idx);
                  }}
                  aria-label={`Show testimonial ${idx + 1}`}
                  aria-current={idx === safeIdx ? "true" : undefined}
                  className={`h-2 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                    idx === safeIdx
                      ? "w-7 bg-slate-950"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial mobile"
              className="md:hidden w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
