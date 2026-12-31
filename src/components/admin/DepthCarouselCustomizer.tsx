"use client";

import React, { useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import DepthCarousel, {
  type DepthCarouselHandle,
  type DepthCarouselItem,
} from "@/components/ui/DepthCarousel";
import {
  DEFAULT_DEPTH_CAROUSEL,
  type DepthCarouselConfig,
  type DepthCarouselEase,
  type DepthCarouselTiltDirection,
  type EditableProduct,
} from "@/lib/site-defaults";
import { PRODUCTS } from "@/lib/products";

interface DepthCarouselCustomizerProps {
  config: DepthCarouselConfig;
  products?: EditableProduct[];
  onChange: (updates: Partial<DepthCarouselConfig>) => void;
  onReset: () => void;
}

type NumericField =
  |"cardWidth"
  |"cardHeight"
  |"radius"
  |"depth"
  |"spread"
  |"tilt"
  |"perspective"
  |"visibleCards"
  |"falloff"
  |"blur"
  |"duration"
  |"autoplayDelay";

type BooleanField ="autoplay" |"loop" |"showControls" |"showIndicators";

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
  { key: "cardWidth", label: "Card Width", min: 180, max: 640, step: 10, suffix: "px", decimals: 0 },
  { key: "cardHeight", label: "Card Height", min: 220, max: 560, step: 10, suffix: "px", decimals: 0 },
  { key: "radius", label: "Corner Radius", min: 0, max: 48, step: 1, suffix: "px", decimals: 0 },
  { key: "depth", label: "Depth", min: 80, max: 420, step: 10, suffix: "px", decimals: 0 },
  { key: "spread", label: "Spread", min: 0, max: 220, step: 5, suffix: "px", decimals: 0 },
  { key: "tilt", label: "Tilt", min: 0, max: 60, step: 1, suffix: "°", decimals: 0 },
  { key: "perspective", label: "Perspective", min: 600, max: 2400, step: 50, suffix: "px", decimals: 0 },
  { key: "visibleCards", label: "Visible Cards", min: 2, max: 6, step: 1, decimals: 0 },
  { key: "falloff", label: "Falloff", min: 0.05, max: 0.5, step: 0.01, decimals: 2 },
  { key: "blur", label: "Blur", min: 0, max: 16, step: 1, suffix: "px", decimals: 0 },
  { key: "duration", label: "Duration", min: 200, max: 1400, step: 50, suffix: "ms", decimals: 0 },
  { key: "autoplayDelay", label: "Autoplay Delay", min: 1200, max: 6000, step: 100, suffix: "ms", decimals: 0 },
];

const SWITCHES: Array<{ key: BooleanField; label: string }> = [
  { key: "autoplay", label: "Autoplay" },
  { key: "loop", label: "Loop" },
  { key: "showControls", label: "Controls" },
  { key: "showIndicators", label: "Indicators" },
];

const EASE_OPTIONS: Array<{ value: DepthCarouselEase; label: string }> = [
  { value: "power3.out", label: "Power3 Out" },
  { value: "power2.inOut", label: "Power2 In Out" },
  { value: "expo.out", label: "Expo Out" },
  { value: "back.out", label: "Back Out" },
  { value: "none", label: "Linear" },
];

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function toColorInputHex(hex: string): string {
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, r, g, b] = clean;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  if (/^#[0-9a-fA-F]{8}$/.test(clean)) return clean.slice(0, 7);
  return DEFAULT_DEPTH_CAROUSEL.tint;
}

/** Admin customizer exposing all 19 ReactBits DepthCarousel controls with live 3D preview. */
export default function DepthCarouselCustomizer({
  config,
  products,
  onChange,
  onReset,
}: DepthCarouselCustomizerProps) {
  const previewRef = useRef<DepthCarouselHandle | null>(null);
  const [tintDraft, setTintDraft] = useState<string | null>(null);

  const previewItems = useMemo<DepthCarouselItem[]>(
    () =>
      (products ?? PRODUCTS)
        .filter((p) => !("enabled" in p && p.enabled === false))
        .map((p) => ({
          id: p.slug,
          image: p.image,
          alt: p.imageAlt,
          title: p.name,
          subtitle: p.category,
          href: `/products/${p.slug}`,
        })),
    [products]
  );

  return (
    <section
      id="depth-carousel-customizer"
      className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-[0_6px_30px_rgba(2,6,23,0.03)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Software Products DepthCarousel Customizer
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Live 3D depth-rail controls for &ldquo;Software Products Built In-House&rdquo; (19 ReactBits controls).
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
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Depth Carousel
          </button>
        </div>
      </div>

      {/* Section Heading & CTA Copy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Section Headline</label>
          <input
            type="text"
            value={config.headline ?? DEFAULT_DEPTH_CAROUSEL.headline ?? ""}
            onChange={(e) => onChange({ headline: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Header Link Text</label>
          <input
            type="text"
            value={config.ctaText ?? DEFAULT_DEPTH_CAROUSEL.ctaText ?? ""}
            onChange={(e) => onChange({ ctaText: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Section Subtitle</label>
          <input
            type="text"
            value={config.subtitle ?? DEFAULT_DEPTH_CAROUSEL.subtitle ?? ""}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Header Link URL</label>
          <input
            type="text"
            value={config.ctaHref ?? DEFAULT_DEPTH_CAROUSEL.ctaHref ?? ""}
            onChange={(e) => onChange({ ctaHref: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
          />
        </div>
      </div>

      {/* Interactive 3D Live Preview */}
      <div className="relative h-[460px] w-full rounded-xl border border-slate-200/90 bg-slate-50/75 overflow-hidden">
        <DepthCarousel ref={previewRef} items={previewItems} {...config} />
      </div>

      {/* Depth Tint + Selectors + 12 Sliders + 4 Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-700">Depth Tint</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label={`Depth Tint: ${config.tint}`}
              value={toColorInputHex(config.tint)}
              onChange={(e) => onChange({ tint: e.target.value })}
              className="w-8 h-8 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5"
            />
            <input
              type="text"
              aria-label="Depth Tint value"
              value={tintDraft ?? config.tint}
              onChange={(e) => {
                const v = e.target.value;
                setTintDraft(v);
                if (HEX_COLOR_RE.test(v.trim())) onChange({ tint: v.trim() });
              }}
              onBlur={() => setTintDraft(null)}
              className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
            />
          </div>
        </div>

        <label className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-slate-700">Tilt Direction</span>
          <select
            value={config.tiltDirection}
            onChange={(e) =>
              onChange({ tiltDirection: e.target.value as DepthCarouselTiltDirection })
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            <option value="right">Right</option>
            <option value="left">Left</option>
          </select>
        </label>

        <label className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-slate-700">Ease</span>
          <select
            value={config.ease}
            onChange={(e) => onChange({ ease: e.target.value as DepthCarouselEase })}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
          >
            {EASE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 12 Numeric Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SLIDERS.map((s) => {
          const val = config[s.key];
          const isDelayDisabled = s.key === "autoplayDelay" && !config.autoplay;
          return (
            <label
              key={s.key}
              className={`rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 space-y-2 block ${
                isDelayDisabled ? "opacity-55" : ""
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{s.label}</span>
                <span className="font-mono font-semibold text-slate-900">
                  {Number(val).toFixed(s.decimals)}
                  {s.suffix || ""}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                disabled={isDelayDisabled}
                value={val}
                onChange={(e) => onChange({ [s.key]: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer disabled:cursor-not-allowed"
              />
            </label>
          );
        })}
      </div>

      {/* 4 Switches */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {SWITCHES.map((sw) => {
          const checked = Boolean(config[sw.key]);
          return (
            <button
              key={sw.key}
              type="button"
              role="switch"
              aria-checked={checked}
              onClick={() => onChange({ [sw.key]: !checked })}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                checked
                  ? "bg-slate-950 text-white border-slate-900"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <span>{sw.label}</span>
              <span
                className={`w-7 h-4 rounded-full p-0.5 transition-colors ${
                  checked ? "bg-blue-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`block w-3 h-3 rounded-full bg-white transition-transform ${
                    checked ? "translate-x-3" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
