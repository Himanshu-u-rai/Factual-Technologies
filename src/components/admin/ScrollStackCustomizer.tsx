"use client";

import React from "react";
import Image from "next/image";
import { RotateCcw, ArrowUpRight } from "lucide-react";
import ScrollStack, { ScrollStackItem } from "@/components/ui/ScrollStack";
import {
  DEFAULT_SCROLL_STACK,
  SCROLL_STACK_PRESETS,
  type ScrollStackConfig,
  type ScrollStackPreset,
} from "@/lib/site-defaults";

interface ScrollStackCustomizerProps {
  config: ScrollStackConfig;
  onChange: (updates: Partial<ScrollStackConfig>) => void;
  onReset: () => void;
}

type NumericField =
  |"itemDistance"
  |"itemStackDistance"
  |"stackPositionPct"
  |"itemScale"
  |"baseScale"
  |"dimAmount"
  |"blurAmount"
  |"tiltAmount"
  |"rotationAmount"
  |"holdDistance"
  |"cardHeight";

type BooleanField ="smoothScroll" |"snap";

interface SliderSpec {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  decimals: number;
}

const SLIDERS: SliderSpec[] = [
  { key: "itemDistance", label: "Item Distance", min: 0, max: 200, step: 5, suffix: "px", decimals: 0 },
  { key: "itemStackDistance", label: "Stack Distance", min: 0, max: 60, step: 1, suffix: "px", decimals: 0 },
  { key: "stackPositionPct", label: "Stack Position", min: 0, max: 40, step: 1, suffix: "%", decimals: 0 },
  { key: "itemScale", label: "Item Scale", min: 0, max: 0.15, step: 0.005, decimals: 3 },
  { key: "baseScale", label: "Base Scale", min: 0.5, max: 1, step: 0.01, decimals: 2 },
  { key: "dimAmount", label: "Dim", min: 0, max: 0.6, step: 0.01, decimals: 2 },
  { key: "blurAmount", label: "Blur", min: 0, max: 8, step: 0.1, suffix: "px", decimals: 1 },
  { key: "tiltAmount", label: "Tilt", min: 0, max: 45, step: 1, suffix: "°", decimals: 0 },
  { key: "rotationAmount", label: "Rotation", min: 0, max: 10, step: 0.5, suffix: "°", decimals: 1 },
  { key: "holdDistance", label: "Hold Distance", min: 0, max: 300, step: 10, suffix: "px", decimals: 0 },
  { key: "cardHeight", label: "Card Height", min: 160, max: 360, step: 10, suffix: "px", decimals: 0 },
];

const TOGGLES: Array<{ key: BooleanField; label: string; hint: string }> = [
  { key: "smoothScroll", label: "Smooth Scroll", hint: "Glide page wheel scroll smoothly" },
  { key: "snap", label: "Snap", hint: "Settle scroll onto nearest card" },
];

const PRESET_OPTIONS: ScrollStackPreset[] = ["stack","deck","pile","focus","flat"];

const PREVIEW_CARDS = [
  { title: "Digital Product Engineering", src: "/services/product-engineering.jpg" },
  { title: "AI Systems & Automation", src: "/services/ai-automation.jpg" },
  { title: "Cloud Infrastructure & Data", src: "/services/cloud-infrastructure.jpg" },
  { title: "Website Development", src: "/services/website-development.jpg" },
  { title: "Custom Software Development", src: "/services/custom-software.jpg" },
  { title: "SaaS Development", src: "/services/saas-development.jpg" },
];

/** Admin customizer exposing all ReactBits ScrollStack presets, sliders, height, and switches. */
export default function ScrollStackCustomizer({
  config,
  onChange,
  onReset,
}: ScrollStackCustomizerProps) {
  const applyPreset = (preset: ScrollStackPreset) => {
    onChange({ preset, ...SCROLL_STACK_PRESETS[preset] });
  };

  return (
    <div
      id="scroll-stack-customizer"
      className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            Engineering Services ScrollStack Customizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tune stack depth, card distance, scale, tilt, blur, dim, and height for the Engineering Services section (#services).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-pressed={config.enabled !== false}
            onClick={() => onChange({ enabled: config.enabled === false })}
            className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              config.enabled !== false
                ? "bg-slate-950 text-white border-slate-950"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {config.enabled !== false ? "Section Shown" : "Section Hidden"}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Stack</span>
          </button>
        </div>
      </div>

      {/* Section Heading & CTA Copy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Section Headline</label>
          <input
            type="text"
            value={config.headline ?? DEFAULT_SCROLL_STACK.headline ?? ""}
            onChange={(e) => onChange({ headline: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <label className="text-xs font-medium text-slate-700 block">Section Subtitle</label>
          <input
            type="text"
            value={config.subtitle ?? DEFAULT_SCROLL_STACK.subtitle ?? ""}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Header Link Text</label>
          <input
            type="text"
            value={config.ctaText ?? DEFAULT_SCROLL_STACK.ctaText ?? ""}
            onChange={(e) => onChange({ ctaText: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Header Link URL</label>
          <input
            type="text"
            value={config.ctaHref ?? DEFAULT_SCROLL_STACK.ctaHref ?? ""}
            onChange={(e) => onChange({ ctaHref: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Card Button Label</label>
          <input
            type="text"
            value={config.cardCtaText ?? DEFAULT_SCROLL_STACK.cardCtaText ?? ""}
            onChange={(e) => onChange({ cardCtaText: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
      </div>

      {/* Interactive Contained Scroll Preview */}
      <div className="rounded-xl bg-slate-50/70 border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between text-xs font-mono text-slate-500 px-4 py-2.5 border-b border-slate-200 bg-white">
          <span>LIVE SCROLL PREVIEW · PRESET: {config.preset.toUpperCase()}</span>
          <span>Scroll inside frame · 6 service cards</span>
        </div>
        <div className="h-[340px] sm:h-[380px] w-full">
          <ScrollStack
            useWindowScroll={false}
            smoothScroll={false}
            itemDistance={config.itemDistance}
            itemStackDistance={config.itemStackDistance}
            stackPosition={`${config.stackPositionPct}%`}
            itemScale={config.itemScale}
            baseScale={config.baseScale}
            dimAmount={config.dimAmount}
            blurAmount={config.blurAmount}
            tiltAmount={config.tiltAmount}
            rotationAmount={config.rotationAmount}
            holdDistance={config.holdDistance}
            snap={config.snap}
            innerClassName="px-4 sm:px-6"
          >
            {PREVIEW_CARDS.map((card) => (
              <ScrollStackItem
                key={card.title}
                itemClassName="!p-0 overflow-hidden bg-slate-950 border border-slate-800/80"
                style={{ height: `${Math.min(Math.max(config.cardHeight * 0.68, 120), 220)}px` }}
              >
                <div className="relative w-full h-full">
                  <Image
                    src={card.src}
                    alt={card.title}
                    fill
                    sizes="600px"
                    className="object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/45 to-slate-950/75"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 h-full flex flex-col items-center justify-center px-6 text-center">
                    <span className="font-display text-lg sm:text-2xl font-semibold text-white tracking-tight">
                      {card.title}
                    </span>
                  </div>
                  <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-slate-950 text-xs font-semibold">
                    <span>View more</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </ScrollStackItem>
            ))}
          </ScrollStack>
        </div>
      </div>

      {/* Preset Selector */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label
            htmlFor="ss-preset"
            className="block text-xs font-semibold text-slate-700"
          >
            Preset
          </label>
          <p className="text-xs text-slate-500">
            Applies React Bits optical stack presets (`Stack`, `Deck`, `Pile`, `Focus`, `Flat`).
          </p>
        </div>
        <select
          id="ss-preset"
          value={config.preset}
          onChange={(e) => applyPreset(e.target.value as ScrollStackPreset)}
          className="sm:w-52 min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 capitalize cursor-pointer"
        >
          {PRESET_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Range Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SLIDERS.map((spec) => {
          const val = config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`ss-${spec.key}`} className="font-semibold text-slate-700">
                  {spec.label}
                </label>
                <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {Number(val).toFixed(spec.decimals)}
                  {spec.suffix || ""}
                </span>
              </div>
              <input
                id={`ss-${spec.key}`}
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={val}
                onChange={(e) =>
                  onChange({ [spec.key]: parseFloat(e.target.value) } as Partial<ScrollStackConfig>)
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      {/* Behavior Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {TOGGLES.map((toggle) => {
          const enabled = Boolean(config[toggle.key]);
          return (
            <button
              key={toggle.key}
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() =>
                onChange({ [toggle.key]: !enabled } as Partial<ScrollStackConfig>)
              }
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                enabled
                  ? "bg-slate-950 text-white border-slate-900 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{toggle.label}</div>
                <div
                  className={`text-xs truncate ${
                    enabled ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {toggle.hint}
                </div>
              </div>
              <span
                className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 ${
                  enabled ? "bg-blue-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                    enabled ? "translate-x-3.5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>

      {config.preset === DEFAULT_SCROLL_STACK.preset && (
        <p className="text-xs text-slate-400">
          Changes persist automatically to PostgreSQL and sync to live Engineering Services on the homepage.
        </p>
      )}
    </div>
  );
}
