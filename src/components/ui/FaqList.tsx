"use client";

import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

export interface FaqListItem {
  readonly id?: string;
  readonly q: string;
  readonly a: string;
}

interface FaqListProps {
  faqs: ReadonlyArray<FaqListItem>;
  surface?: "flat" | "card";
  defaultOpenFirst?: boolean;
}

/**
 * Renders SSR-visible FAQ accordions so search engines and AI crawlers index
 * all Q&A copy directly in HTML while delivering smooth height and opacity transitions.
 */
export default function FaqList({
  faqs,
  surface = "flat",
  defaultOpenFirst = true,
}: FaqListProps) {
  const baseId = useId();
  const [openIndices, setOpenIndices] = useState<Set<number>>(
    () => new Set(defaultOpenFirst && faqs.length > 0 ? [0] : [])
  );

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

  const wrapperClass =
    surface === "card"
      ? "w-full divide-y divide-slate-200 border border-slate-200 bg-white rounded-2xl overflow-hidden shadow-xs"
      : "w-full divide-y divide-slate-200 border-y border-slate-200";

  return (
    <div className={wrapperClass}>
      {faqs.map((faq, i) => {
        const isOpen = openIndices.has(i);
        const buttonId = `${baseId}-faq-trigger-${i}`;
        const panelId = `${baseId}-faq-panel-${i}`;
        const rowClass =
          surface === "card"
            ? `px-6 transition-colors duration-300 ${
                isOpen ? "bg-slate-50/70" : "bg-white hover:bg-slate-50/45"
              }`
            : `px-2 -mx-2 rounded-lg transition-colors duration-300 ${
                isOpen ? "bg-slate-50/60" : "hover:bg-slate-50/35"
              }`;

        return (
          <div key={faq.id || faq.q || i} className={rowClass}>
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleIndex(i)}
                className="group w-full min-h-[56px] py-5 text-left flex justify-between items-center gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded-md [touch-action:manipulation]"
              >
                <span
                  className={`font-display text-lg sm:text-xl font-semibold tracking-tight transition-colors duration-200 ${
                    isOpen
                      ? "text-slate-950"
                      : "text-slate-900 group-hover:text-blue-700"
                  }`}
                >
                  {faq.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-[color,background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isOpen
                      ? "bg-slate-950 border-slate-950 text-white shadow-xs"
                      : "bg-white border-slate-200 text-slate-500 group-hover:border-slate-400 group-hover:text-slate-900"
                  }`}
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                      isOpen ? "rotate-180" : "rotate-0"
                    }`}
                  />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              }`}
            >
              <div className="overflow-hidden">
                <div
                  className={`pb-6 pl-4 border-l-2 transition-[opacity,transform,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isOpen
                      ? "opacity-100 translate-y-0 border-slate-900/75"
                      : "opacity-0 -translate-y-2 border-transparent"
                  }`}
                >
                  <p className="text-base font-normal text-slate-600 leading-[1.65] max-w-[65ch] [text-wrap:pretty]">
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
