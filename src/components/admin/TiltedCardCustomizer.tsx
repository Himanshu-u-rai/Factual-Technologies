"use client";

import React, { useState } from "react";
import Image from "next/image";
import { RotateCcw, RefreshCw } from "lucide-react";
import TiltedCard, { TiltedCardLayer } from "@/components/ui/TiltedCard";
import {
  DEFAULT_WORK_CARD,
  type TiltedCardAxis,
  type TiltedCardConfig,
} from "@/lib/site-defaults";

interface TiltedCardCustomizerProps {
  config: TiltedCardConfig;
  onChange: (updates: Partial<TiltedCardConfig>) => void;
  onReset: () => void;
}

type NumericField =
  | "rotateAmplitude"
  | "scaleOnHover"
  | "perspective"
  | "smoothness"
  | "glare"
  | "shadow"
  | "parallax"
  | "radius";

type BooleanField =
  | "showTooltip"
  | "displayOverlayContent"
  | "flipOnClick"
  | "reverse"
  | "trackWindow"
  | "floating"
  | "intro";

interface SliderSpec {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  decimals: number;
}

const AXIS_OPTIONS: Array<{ value: TiltedCardAxis; label: string }> = [
  { value: "both", label: "Both Axes" },
  { value: "horizontal", label: "Horizontal Only" },
  { value: "vertical", label: "Vertical Only" },
];

const SLIDERS: SliderSpec[] = [
  { key: "rotateAmplitude", label: "Tilt", min: 0, max: 30, step: 1, suffix: "°", decimals: 0 },
  { key: "scaleOnHover", label: "Scale on Hover", min: 1, max: 1.25, step: 0.01, decimals: 2 },
  { key: "perspective", label: "Perspective", min: 400, max: 2000, step: 50, suffix: "px", decimals: 0 },
  { key: "smoothness", label: "Smoothness", min: 0.05, max: 1, step: 0.05, decimals: 2 },
  { key: "glare", label: "Glare", min: 0, max: 1, step: 0.05, decimals: 2 },
  { key: "shadow", label: "Shadow", min: 0, max: 1, step: 0.05, decimals: 2 },
  { key: "parallax", label: "Parallax", min: 0, max: 2, step: 0.05, decimals: 2 },
  { key: "radius", label: "Radius", min: 0, max: 40, step: 1, suffix: "px", decimals: 0 },
];

const TOGGLES: Array<{ key: BooleanField; label: string; hint: string }> = [
  { key: "showTooltip", label: "Tooltip", hint: "Cursor-following outcome pill" },
  { key: "displayOverlayContent", label: "Overlay", hint: "Floating Z-lifted category badge" },
  { key: "flipOnClick", label: "Flip on Click", hint: "Click card to flip to back summary" },
  { key: "reverse", label: "Reverse", hint: "Invert tilt direction on hover" },
  { key: "trackWindow", label: "Track Window", hint: "Follow pointer across entire screen" },
  { key: "floating", label: "Floating", hint: "Subtle idle 3D drift motion" },
  { key: "intro", label: "Intro", hint: "Initial spring settle on load" },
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
  return DEFAULT_WORK_CARD.glareColor;
}

/** Admin customizer exposing all 17 ReactBits TiltedCard controls with a live dark-stage preview. */
export default function TiltedCardCustomizer({
  config,
  onChange,
  onReset,
}: TiltedCardCustomizerProps) {
  const [draftGlareColor, setDraftGlareColor] = useState<string | null>(null);
  const displayedHex = draftGlareColor ?? config.glareColor;

  const handleHexTextChange = (rawValue: string) => {
    setDraftGlareColor(rawValue);
    const trimmed = rawValue.trim();
    if (HEX_COLOR_RE.test(trimmed)) {
      onChange({ glareColor: trimmed });
    }
  };

  return (
    <div
      id="tilted-card-customizer"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Work Portfolio TiltedCard Customizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tune 3D tilt amplitude, hover scale, perspective, spring damping, specular glare, Z-layer parallax, and click-to-flip behavior for /work case study cards.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraftGlareColor(null);
            onReset();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Tilted Cards</span>
        </button>
      </div>

      {/* Live Dark-Stage Interactive TiltedCard Preview */}
      <div className="rounded-2xl bg-[#050814] border border-slate-800 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400 px-4 py-2.5 border-b border-slate-800/90 bg-[#0A1020]">
          <span>
            LIVE TILTED CARD PREVIEW · {config.axis.toUpperCase()} · {config.rotateAmplitude}° TILT
          </span>
          <span>
            {config.flipOnClick
              ? "Hover to tilt · Click card to flip"
              : "Hover to tilt · Click-to-flip disabled"}
          </span>
        </div>

        <div className="p-6 sm:p-10 flex items-center justify-center">
          <div className="w-full max-w-[360px]">
            <TiltedCard
              axis={config.axis}
              rotateAmplitude={config.rotateAmplitude}
              scaleOnHover={config.scaleOnHover}
              perspective={config.perspective}
              smoothness={config.smoothness}
              glare={config.glare}
              glareColor={config.glareColor}
              shadow={config.shadow}
              parallax={config.parallax}
              radius={config.radius}
              showTooltip={config.showTooltip}
              displayOverlayContent={config.displayOverlayContent}
              flipOnClick={config.flipOnClick}
              reverse={config.reverse}
              trackWindow={config.trackWindow}
              floating={config.floating}
              intro={config.intro}
              captionText="42% faster dispatch turnaround"
              overlayDepth={28}
              overlayContent={
                <div className="p-4 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-950/90 text-white text-[11px] font-semibold border border-white/15 shadow-sm">
                    Cloud &amp; Logistics
                  </span>
                  {config.flipOnClick && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/95 text-slate-900 text-[10px] font-semibold border border-slate-200 shadow-xs">
                      <RefreshCw className="w-2.5 h-2.5" aria-hidden="true" />
                      <span>Flip</span>
                    </span>
                  )}
                </div>
              }
              backContent={
                <div className="h-full w-full bg-[#0A1020] text-white p-6 border border-slate-700/80 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-[11px] font-semibold text-blue-300">
                      Cloud &amp; Logistics
                    </span>
                    <h3 className="text-base font-bold tracking-tight text-white">
                      SancharOne Dispatch Portal
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      42% faster dispatch turnaround across multi-hub fleet routing and live inventory sync.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {["Next.js", "PostgreSQL", "Kafka", "Redis"].map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-[10px] font-mono text-slate-200"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-semibold text-blue-400">Read Case Study</span>
                      <span>Click card to flip to front</span>
                    </div>
                  </div>
                </div>
              }
            >
              <div
                className="bg-white text-slate-950 border border-white/15 overflow-hidden flex flex-col"
                style={{ borderRadius: `${config.radius}px` }}
              >
                <div className="p-3 pb-0">
                  <TiltedCardLayer depth={16}>
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px] bg-slate-100">
                      <Image
                        src="/projects/sancharone-dashboard.png"
                        alt="SancharOne Dispatch Portal preview"
                        fill
                        sizes="360px"
                        className="object-cover object-top"
                      />
                    </div>
                  </TiltedCardLayer>
                </div>

                <div className="p-5 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-950 tracking-tight">
                      SancharOne Dispatch Portal
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      Real-time fleet dispatch engine synchronizing multi-hub schedules and automated route telemetry.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Outcome
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      42% faster dispatch turnaround
                    </span>
                  </div>
                </div>
              </div>
            </TiltedCard>
          </div>
        </div>
      </div>

      {/* Axis Selector & Glare Color Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
          <label
            htmlFor="tc-axis"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
          >
            Axis
          </label>
          <select
            id="tc-axis"
            value={config.axis}
            onChange={(e) => onChange({ axis: e.target.value as TiltedCardAxis })}
            className="w-full min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 cursor-pointer"
          >
            {AXIS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
          <label
            htmlFor="tc-glare-hex"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
          >
            Glare Color
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="tc-glare-picker"
              type="color"
              aria-label="Glare Color Picker"
              value={toColorInputHex(config.glareColor)}
              onChange={(e) => {
                setDraftGlareColor(null);
                onChange({ glareColor: e.target.value });
              }}
              className="w-10 h-9 p-0.5 rounded-lg border border-slate-200 bg-white cursor-pointer shrink-0"
            />
            <input
              id="tc-glare-hex"
              type="text"
              value={displayedHex}
              onChange={(e) => handleHexTextChange(e.target.value)}
              onBlur={() => setDraftGlareColor(null)}
              placeholder="#ffffff"
              className="w-full min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* 8 Numeric Range Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SLIDERS.map((spec) => {
          const val = config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center justify-between text-xs gap-2">
                <label htmlFor={`tc-${spec.key}`} className="font-semibold text-slate-700">
                  {spec.label}
                </label>
                <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {Number(val).toFixed(spec.decimals)}
                  {spec.suffix || ""}
                </span>
              </div>
              <input
                id={`tc-${spec.key}`}
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={val}
                onChange={(e) =>
                  onChange({
                    [spec.key]: parseFloat(e.target.value),
                  } as Partial<TiltedCardConfig>)
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      {/* 7 Behavior Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        {TOGGLES.map((toggle) => {
          const enabled = Boolean(config[toggle.key]);
          return (
            <button
              key={toggle.key}
              type="button"
              role="switch"
              aria-checked={enabled}
              onClick={() =>
                onChange({ [toggle.key]: !enabled } as Partial<TiltedCardConfig>)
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
                  className={`text-[10px] truncate ${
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

      <p className="text-[11px] text-slate-400">
        Changes persist automatically to PostgreSQL and sync to all interactive case study TiltedCards on /work.
      </p>
    </div>
  );
}
