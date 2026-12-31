"use client";

import React, { useEffect, useId, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";

export interface FaqListItem {
  readonly id?: string;
  readonly q: string;
  readonly a: string;
}

interface FaqListProps {
  faqs: ReadonlyArray<FaqListItem>;
  surface?: "flat" | "card";
  tone?: "light" | "dark";
  defaultOpenFirst?: boolean;
}

/**
 * Minimal CRED-inspired editorial accordion with full keyboard/ARIA semantics,
 * optional Expand/Collapse all control, and SSR-visible HTML answers for SEO/AEO.
 */
export default function FaqList({
  faqs,
  surface = "flat",
  tone = "light",
  defaultOpenFirst = true,
}: FaqListProps) {
  const baseId = useId();
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set(defaultOpenFirst && faqs.length > 0 ? [0] : [])
  );

  const isDark = tone === "dark";
  const allOpen = faqs.length > 0 && openIndices.size === faqs.length;

  const toggleIndex = (idx: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  const toggleAll = () => {
    setOpenIndices(allOpen ? new Set() : new Set(faqs.map((_, idx) => idx)));
  };

  const borderColor = isDark ? "border-white/12" : "border-slate-200";
  const dividerColor = isDark ? "divide-white/12" : "divide-slate-200";
  const wrapperClass =
    surface === "card"
      ? `w-full divide-y ${dividerColor} border-y ${borderColor}`
      : `w-full divide-y ${dividerColor} border-y ${borderColor}`;

  return (
    <div className="w-full space-y-3">
      {faqs.length > 2 && (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={toggleAll}
            className={`text-xs font-mono transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded px-1 py-0.5 ${
              isDark
                ? "text-slate-400 hover:text-white"
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}

      <div className={wrapperClass}>
        {faqs.map((faq, i) => {
          const isOpen = openIndices.has(i);
          const buttonId = `${baseId}-faq-trigger-${i}`;
          const panelId = `${baseId}-faq-panel-${i}`;

          return (
            <div key={faq.id || faq.q || i}>
              <h3 className="m-0">
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggleIndex(i)}
                  className={`group w-full py-6 sm:py-7 text-left flex justify-between items-center gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 rounded-sm [touch-action:manipulation] ${
                    isDark ? "focus-visible:ring-offset-slate-950" : "focus-visible:ring-offset-white"
                  }`}
                >
                  <span
                    className={`font-display text-lg sm:text-[22px] font-medium tracking-tight leading-[1.35] transition-colors duration-200 ${
                      isDark
                        ? isOpen
                          ? "text-white"
                          : "text-slate-200 group-hover:text-white"
                        : isOpen
                          ? "text-slate-950"
                          : "text-slate-900 group-hover:text-blue-700"
                    }`}
                  >
                    {faq.q}
                  </span>
                  <ChevronDown
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className={`w-5 h-5 shrink-0 transition-[transform,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isDark
                        ? isOpen
                          ? "rotate-180 text-white"
                          : "rotate-0 text-slate-400 group-hover:text-white"
                        : isOpen
                          ? "rotate-180 text-slate-950"
                          : "rotate-0 text-slate-400 group-hover:text-slate-950"
                    }`}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
                className={`grid transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <div
                    className={`pb-7 pr-8 transition-[opacity,transform] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
                    }`}
                  >
                    <p
                      className={`text-base sm:text-[17px] font-normal leading-[1.75] max-w-[78ch] [text-wrap:pretty] ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export interface FaqBandProps {
  id?: string;
  ariaLabel?: string;
  label?: string;
  title?: string;
  subtitle?: string;
  faqs: ReadonlyArray<FaqListItem>;
  tone?: "dark" | "light";
  defaultOpen?: boolean;
  ctaLabel?: string;
  ctaMeta?: string;
  ctaHref?: string;
}

/**
 * Full-width CRED-inspired collapsible FAQ band: collapsed by default to keep pages
 * calm, keyboard-accessible, auto-opens on matching #hash navigation, keeps all answers
 * SSR-visible inside DOM, and supports individual Q&A toggles inside.
 */
export function FaqBand({
  id,
  ariaLabel = "Frequently asked questions",
  label = "FAQs",
  title,
  subtitle,
  faqs,
  tone = "dark",
  defaultOpen = false,
  ctaLabel,
  ctaMeta,
  ctaHref = "/contact",
}: FaqBandProps) {
  const bandId = useId();
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `${bandId}-drawer`;
  const triggerId = `${bandId}-trigger`;

  useEffect(() => {
    if (!id || typeof window === "undefined") return;
    const syncHash = () => {
      if (window.location.hash === `#${id}`) {
        setOpen(true);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [id]);

  if (faqs.length === 0) return null;

  const isDark = tone === "dark";

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`w-full border-y scroll-mt-20 ${
        isDark
          ? "bg-slate-950 text-white border-white/12"
          : "bg-slate-50/70 text-slate-950 border-slate-200"
      }`}
    >
      <button
        id={triggerId}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`group w-full min-h-[88px] sm:min-h-[120px] px-6 flex items-center justify-center gap-3 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 [touch-action:manipulation] ${
          isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-100/70"
        }`}
      >
        <span
          className={`font-display text-lg sm:text-xl font-normal tracking-[0.14em] uppercase ${
            isDark ? "text-slate-200 group-hover:text-white" : "text-slate-800 group-hover:text-slate-950"
          }`}
        >
          {label}
        </span>
        <ChevronDown
          strokeWidth={1.6}
          aria-hidden="true"
          className={`w-5 h-5 transition-[transform,color] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
            open ? "rotate-180" : "rotate-0"
          } ${isDark ? "text-slate-400 group-hover:text-white" : "text-slate-500 group-hover:text-slate-950"}`}
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-12 pb-16 sm:pb-24 pt-4 sm:pt-8 space-y-10 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              open ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
            }`}
          >
            {(title || subtitle) && (
              <div className="space-y-2 max-w-3xl">
                {title && (
                  <h2
                    className={`font-display text-2xl sm:text-3xl font-medium tracking-tight ${
                      isDark ? "text-white" : "text-slate-950"
                    }`}
                  >
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p
                    className={`text-base leading-relaxed ${
                      isDark ? "text-slate-400" : "text-slate-600"
                    }`}
                  >
                    {subtitle}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-10 sm:space-y-14">
              {faqs.map((faq, i) => (
                <div key={faq.id || faq.q || i} className="space-y-3 sm:space-y-4">
                  <h3
                    className={`font-display text-xl sm:text-2xl font-semibold tracking-tight leading-[1.3] ${
                      isDark ? "text-white" : "text-slate-950"
                    }`}
                  >
                    {faq.q}
                  </h3>
                  <p
                    className={`text-base sm:text-[17px] font-normal leading-[1.75] max-w-[78ch] [text-wrap:pretty] ${
                      isDark ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            {ctaLabel && (
              <div
                className={`pt-4 flex flex-wrap items-center justify-between gap-4 text-sm ${
                  isDark ? "text-slate-400" : "text-slate-600"
                }`}
              >
                <span>{ctaMeta || "Have a question that is not listed here?"}</span>
                <Link
                  href={ctaHref}
                  className={`inline-flex items-center gap-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded ${
                    isDark ? "text-white hover:text-blue-400" : "text-slate-950 hover:text-blue-700"
                  }`}
                >
                  <span>{ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
