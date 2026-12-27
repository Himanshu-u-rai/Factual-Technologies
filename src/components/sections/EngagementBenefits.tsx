"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  X,
} from "lucide-react";
import {
  PiCalendarCheckDuotone,
  PiLightningDuotone,
  PiShieldCheckDuotone,
  PiStackDuotone,
} from "react-icons/pi";
import { KineticHeading } from "@/components/motion-primitives";
import AgentRelay, { type RelayAgent } from "@/components/ui/AgentRelay";
import Button from "@/components/ui/Button";
import {
  DEFAULT_ENGAGEMENT_BENEFITS,
  type EngagementBenefitsConfig,
} from "@/lib/site-defaults";

interface EngagementBenefitsProps {
  config?: EngagementBenefitsConfig;
}

const ICONS = {
  calendar: PiCalendarCheckDuotone,
  bolt: PiLightningDuotone,
  shield: PiShieldCheckDuotone,
  layers: PiStackDuotone,
};

/** Interactive ReactBits AgentRelay engagement routing strip with center FLIP card expansion. */
export default function EngagementBenefits({ config }: EngagementBenefitsProps) {
  const cfg = config ?? DEFAULT_ENGAGEMENT_BENEFITS;
  const prefersReduced = Boolean(useReducedMotion());

  const [selectedId, setSelectedId] = useState<string>(cfg.items[0]?.id ?? "");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);
  const modalCardRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const items = cfg.items;
  const validSelectedId = items.some((it) => it.id === selectedId)
    ? selectedId
    : (items[0]?.id ?? "");
  const expandedIndex = expandedId ? items.findIndex((it) => it.id === expandedId) : -1;
  const expandedItem = expandedIndex >= 0 ? items[expandedIndex] : null;

  const relayAgents: RelayAgent[] = useMemo(
    () =>
      items.map((item) => {
        const Icon = ICONS[item.icon] || PiStackDuotone;
        return {
          id: item.id,
          name: item.title,
          task: item.task,
          color: item.color ?? "#2563eb",
          icon: <Icon className="w-[19px] h-[19px]" aria-hidden="true" />,
        };
      }),
    [items]
  );

  const closeModal = useCallback(() => {
    setExpandedId(null);
  }, []);

  const stepModal = useCallback(
    (delta: number) => {
      originRectRef.current = null;
      if (items.length === 0) return;
      setExpandedId((prev) => {
        const currIdx = prev ? items.findIndex((it) => it.id === prev) : 0;
        const safeIdx = currIdx >= 0 ? currIdx : 0;
        const nextItem = items[(safeIdx + delta + items.length) % items.length];
        if (!nextItem) return prev;
        setSelectedId(nextItem.id);
        return nextItem.id;
      });
    },
    [items]
  );

  useEffect(() => {
    if (!expandedItem || typeof window === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") stepModal(-1);
      if (e.key === "ArrowRight") stepModal(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expandedItem, closeModal, stepModal]);

  useEffect(() => {
    const cardEl = modalCardRef.current;
    const origin = originRectRef.current;
    if (!cardEl || !expandedItem || prefersReduced) return;
    originRectRef.current = null;

    const targetRect = cardEl.getBoundingClientRect();
    if (!targetRect.width || !targetRect.height) return;

    if (origin && origin.width > 0 && origin.height > 0) {
      const dx = origin.left + origin.width / 2 - (targetRect.left + targetRect.width / 2);
      const dy = origin.top + origin.height / 2 - (targetRect.top + targetRect.height / 2);
      const sx = Math.max(0.25, origin.width / targetRect.width);
      const sy = Math.max(0.15, origin.height / targetRect.height);
      const anim = cardEl.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`, opacity: 0.5 },
          { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 },
        ],
        {
          duration: 360,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "both",
        }
      );
      return () => anim.cancel();
    }

    const anim = cardEl.animate(
      [
        { transform: "scale(0.94) translateY(10px)", opacity: 0 },
        { transform: "scale(1) translateY(0)", opacity: 1 },
      ],
      {
        duration: 280,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      }
    );
    return () => anim.cancel();
  }, [expandedItem, prefersReduced]);

  if (cfg.enabled === false) return null;

  const ExpandedIcon = expandedItem ? ICONS[expandedItem.icon] || PiStackDuotone : PiStackDuotone;
  const accentColor =
    expandedItem && cfg.colored !== false
      ? expandedItem.color ?? "#2563eb"
      : "#0f172a";

  const centerModalPortal =
    expandedItem && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="engagement-expanded-title"
          >
            <div
              className="absolute inset-0 bg-slate-950/65 backdrop-blur-md transition-opacity"
              onClick={closeModal}
              aria-hidden="true"
            />
            <div
              ref={modalCardRef}
              className="ft-engagement-modal relative w-full max-w-xl rounded-[28px] bg-white border border-slate-200/90 shadow-[0_32px_90px_-24px_rgba(2,6,23,0.48)] overflow-hidden"
            >
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: accentColor }}
                aria-hidden="true"
              />

              <div className="p-6 sm:p-9 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-13 h-13 rounded-2xl flex items-center justify-center text-white shadow-sm shrink-0"
                      style={{ backgroundColor: accentColor }}
                    >
                      <ExpandedIcon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-[0.01em]"
                        style={{
                          backgroundColor: `${accentColor}16`,
                          color: accentColor,
                        }}
                      >
                        Pillar {String(expandedIndex + 1).padStart(2, "0")} /{" "}
                        {String(items.length).padStart(2, "0")}
                      </span>
                      {expandedItem.task && (
                        <p className="text-xs font-medium text-slate-500">
                          {expandedItem.task}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={closeModal}
                    aria-label="Close expanded card"
                    className="w-10 h-10 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-950 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-3">
                  <h3
                    id="engagement-expanded-title"
                    className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 leading-[1.15]"
                  >
                    {expandedItem.title}
                  </h3>
                  <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
                    {expandedItem.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  {items.length > 1 ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => stepModal(-1)}
                        aria-label="Previous engagement pillar"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => stepModal(1)}
                        aria-label="Next engagement pillar"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        <span>Next</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <span />
                  )}

                  {cfg.ctaText && (
                    <Button
                      href={cfg.ctaHref || "/contact"}
                      variant="primary"
                      size="sm"
                      onClick={closeModal}
                      icon={<ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />}
                    >
                      {cfg.ctaText}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <section
        id="engagement-model"
        aria-label="Engineering engagement benefits"
        className="py-12 sm:py-26 bg-transparent text-slate-950"
      >
        <div className="max-w-[1280px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12 items-center">
          <div className="xl:col-span-5 xl:col-start-1 xl:row-start-1 text-center xl:text-left max-w-3xl mx-auto xl:mx-0 xl:max-w-xl space-y-4 xl:self-end">
            <KineticHeading
              text={cfg.headline}
              highlight={cfg.gradientHighlight}
              tone="light"
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
            />
            {cfg.subtitle && (
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto xl:mx-0 leading-relaxed">
                {cfg.subtitle}
              </p>
            )}
          </div>

          <div className="xl:col-span-7 xl:col-start-6 xl:row-span-2 flex flex-col items-center justify-center gap-5 xl:rounded-[28px] xl:bg-slate-50/80 xl:border xl:border-slate-200/80 xl:p-8 2xl:p-10">
            <AgentRelay
              agents={relayAgents}
              value={validSelectedId}
              onChange={(id) => setSelectedId(id)}
              onActivate={(agent, rect) => {
                originRectRef.current = rect;
                setSelectedId(agent.id);
                setExpandedId(agent.id);
              }}
              label={cfg.relayLabel ?? "Scale Hub"}
              width={cfg.width ?? 500}
              spacing={cfg.spacing ?? 40}
              duration={cfg.duration ?? 1120}
              showTasks={cfg.showTasks ?? true}
              colored={cfg.colored ?? true}
              disabled={cfg.disabled ?? false}
            />
            <p className="text-xs font-medium text-slate-600">
              Click any card to route and expand full details
            </p>
          </div>

          {cfg.ctaText && (
            <div className="xl:col-span-5 xl:col-start-1 xl:row-start-2 flex justify-center xl:justify-start xl:self-start pt-1">
              <Button
                href={cfg.ctaHref || "/contact"}
                variant="primary"
                size="md"
                icon={
                  <ArrowUpRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                }
              >
                {cfg.ctaText}
              </Button>
            </div>
          )}
        </div>
      </section>
      {centerModalPortal}
    </>
  );
}
