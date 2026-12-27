"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Play, RotateCcw } from "lucide-react";
import Preloader from "@/components/ui/Preloader";
import { Logo } from "@/components/ui/Logo";
import {
  DEFAULT_PRELOADER,
  isLightHexColor,
  type PreloaderConfig,
  type PreloaderCounterPosition,
  type PreloaderProgressPosition,
  type PreloaderReducedFallback,
  type PreloaderSlideDirection,
  type PreloaderStairsDirection,
  type PreloaderStairsFrom,
  type PreloaderTheme,
  type PreloaderVariant,
} from "@/lib/site-defaults";

interface PreloaderCustomizerProps {
  config: PreloaderConfig;
  onChange: (updates: Partial<PreloaderConfig>) => void;
  onReset: () => void;
}

type NumericField =
  | "duration"
  | "holdDuration"
  | "exitDuration"
  | "textFadeThreshold"
  | "grain"
  | "backdropBlur";

type ColorField = "bgColor" | "textColor";

type ToggleField =
  | "enabled"
  | "oncePerSession"
  | "showLogo"
  | "showPercentageSign"
  | "showProgressBar"
  | "respectReducedMotion";

const VARIANT_OPTIONS: Array<{ value: PreloaderVariant; label: string; hint: string }> = [
  { value: "stairs", label: "Stairs", hint: "Staggered vertical columns" },
  { value: "percentage", label: "Percentage", hint: "Clean full-screen numeral" },
  { value: "circle", label: "Circle Iris", hint: "Radial gauge + circular wipe" },
  { value: "slide", label: "Slide Panel", hint: "Directional full-viewport sweep" },
  { value: "curtain", label: "Split Curtain", hint: "Twin theater parting doors" },
];

const THEME_OPTIONS: Array<{ value: PreloaderTheme; label: string }> = [
  { value: "dark", label: "Dark Slate" },
  { value: "light", label: "Architectural Light" },
  { value: "auto", label: "Auto" },
];

const COUNTER_POSITIONS: Array<{ value: PreloaderCounterPosition; label: string }> = [
  { value: "center", label: "Center" },
  { value: "top-left", label: "Top Left" },
  { value: "top-right", label: "Top Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "bottom-right", label: "Bottom Right" },
];

const STAIR_ORIGINS: Array<{ value: PreloaderStairsFrom; label: string }> = [
  { value: "left", label: "Left" },
  { value: "center", label: "Center" },
  { value: "right", label: "Right" },
];

const STAIR_DIRECTIONS: Array<{ value: PreloaderStairsDirection; label: string }> = [
  { value: "up", label: "Up" },
  { value: "down", label: "Down" },
];

const SLIDE_DIRECTIONS: Array<{ value: PreloaderSlideDirection; label: string }> = [
  { value: "up", label: "Up" },
  { value: "down", label: "Down" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

const BAR_POSITIONS: Array<{ value: PreloaderProgressPosition; label: string }> = [
  { value: "bottom", label: "Bottom Edge" },
  { value: "top", label: "Top Edge" },
];

const REDUCED_FALLBACKS: Array<{ value: PreloaderReducedFallback; label: string }> = [
  { value: "fade", label: "Quick Fade" },
  { value: "none", label: "Skip Cover" },
];

const SLIDERS: Array<{
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix: string;
  decimals: number;
}> = [
  { key: "duration", label: "Count Duration", min: 150, max: 4000, step: 50, suffix: "ms", decimals: 0 },
  { key: "holdDuration", label: "Hold Pause", min: 0, max: 1500, step: 20, suffix: "ms", decimals: 0 },
  { key: "exitDuration", label: "Exit Speed", min: 150, max: 1500, step: 20, suffix: "ms", decimals: 0 },
  { key: "textFadeThreshold", label: "Word Fade %", min: 20, max: 100, step: 5, suffix: "%", decimals: 0 },
  { key: "grain", label: "Film Grain", min: 0, max: 1, step: 0.05, suffix: "", decimals: 2 },
  { key: "backdropBlur", label: "Backdrop Blur", min: 0, max: 24, step: 1, suffix: "px", decimals: 0 },
];

const COLORS: Array<{
  key: ColorField;
  label: string;
  hint: string;
  fallback: string;
}> = [
  {
    key: "bgColor",
    label: "Background Color",
    hint: "Cover curtain / stair fill",
    fallback: DEFAULT_PRELOADER.bgColor,
  },
  {
    key: "textColor",
    label: "Text & Counter Color",
    hint: "Primary numerals and copy",
    fallback: DEFAULT_PRELOADER.textColor,
  },
];

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function toColorInputHex(hex: string, fallback: string): string {
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, r, g, b] = clean;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  if (/^#[0-9a-fA-F]{8}$/.test(clean)) return clean.slice(0, 7);
  return fallback;
}

/** Admin customizer for the sitewide ReactBits Pro Preloader with contained live Replay stage. */
export default function PreloaderCustomizer({
  config,
  onChange,
  onReset,
}: PreloaderCustomizerProps) {
  const [colorDrafts, setColorDrafts] = useState<Partial<Record<ColorField, string>>>({});
  const [previewLoading, setPreviewLoading] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const replayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
      }
    };
  }, []);

  const clearReplayTimer = () => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
  };

  const handleReplay = () => {
    clearReplayTimer();
    setHoldOpen(false);
    setPreviewKey((k) => k + 1);
    setPreviewLoading(true);
    replayTimerRef.current = window.setTimeout(() => {
      setPreviewLoading(false);
      replayTimerRef.current = null;
    }, Math.max(250, config.duration));
  };

  const handleToggleHold = () => {
    clearReplayTimer();
    if (holdOpen) {
      setHoldOpen(false);
      setPreviewLoading(false);
      return;
    }
    setHoldOpen(true);
    setPreviewKey((k) => k + 1);
    setPreviewLoading(true);
  };

  const clearColorDraft = (field: ColorField) => {
    setColorDrafts((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleHexTextChange = (field: ColorField, rawValue: string) => {
    setColorDrafts((prev) => ({ ...prev, [field]: rawValue }));
    const trimmed = rawValue.trim();
    if (HEX_COLOR_RE.test(trimmed)) {
      onChange({ [field]: trimmed } as Partial<PreloaderConfig>);
    }
  };

  const handleThemeSelect = (nextTheme: PreloaderTheme) => {
    if (
      nextTheme === "light" &&
      config.bgColor.toUpperCase() === "#050814" &&
      config.textColor.toUpperCase() === "#FFFFFF"
    ) {
      onChange({ theme: nextTheme, bgColor: "#F8FAFC", textColor: "#0F172A" });
      return;
    }
    if (
      nextTheme === "dark" &&
      config.bgColor.toUpperCase() === "#F8FAFC" &&
      config.textColor.toUpperCase() === "#0F172A"
    ) {
      onChange({ theme: nextTheme, bgColor: "#050814", textColor: "#FFFFFF" });
      return;
    }
    onChange({ theme: nextTheme });
  };

  const isLightPreviewSurface = config.bgColor
    ? isLightHexColor(config.bgColor)
    : config.theme === "light";

  const toggles: Array<{
    key: ToggleField;
    checked: boolean;
    label: string;
    hint: string;
  }> = [
    {
      key: "enabled",
      checked: config.enabled,
      label: config.enabled ? "Site Preloader Enabled" : "Site Preloader Disabled",
      hint: "Render curtain reveal on public route initial entry",
    },
    {
      key: "oncePerSession",
      checked: config.oncePerSession,
      label: config.oncePerSession ? "Once Per Session" : "Every Full Page Load",
      hint: "Skip cover on repeated tabs within same browser session",
    },
    {
      key: "showLogo",
      checked: config.showLogo,
      label: config.showLogo ? "Brand Mark Visible" : "Brand Mark Hidden",
      hint: "Show Factual emblem centered cleanly on preloader",
    },
    {
      key: "showPercentageSign",
      checked: config.showPercentageSign,
      label: config.showPercentageSign ? "Percent Symbol (%)" : "Raw Counter Digits",
      hint: "Append % next to the animated progress counter",
    },
    {
      key: "showProgressBar",
      checked: config.showProgressBar,
      label: config.showProgressBar ? "Edge Progress Bar On" : "Edge Progress Bar Off",
      hint: "Display thin accent progress track along viewport edge",
    },
    {
      key: "respectReducedMotion",
      checked: config.respectReducedMotion,
      label: config.respectReducedMotion ? "Respect Reduced Motion" : "Force Motion Effect",
      hint: "Honor user OS prefers-reduced-motion accessibility preference",
    },
  ];

  return (
    <div
      id="preloader-customizer"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Site Preloader Customizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure the ReactBits Pro entrance transition, reveal geometry, counter placement, timing, and visual finish for public routes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            clearReplayTimer();
            setHoldOpen(false);
            setPreviewLoading(false);
            setColorDrafts({});
            onReset();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Preloader</span>
        </button>
      </div>

      {/* Live Contained Interactive Preview Stage */}
      <div className="rounded-2xl bg-slate-50/70 border border-slate-200 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 px-4 py-2.5 border-b border-slate-200/70 bg-white">
          <span>
            LIVE PRELOADER STAGE · {config.variant.toUpperCase()} · {config.duration}MS
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleHold}
              className={`min-h-[32px] px-2.5 py-1 rounded-lg border text-[11px] font-sans font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                holdOpen
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {holdOpen ? (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{holdOpen ? "Release Cover" : "Inspect Cover"}</span>
            </button>
            <button
              type="button"
              onClick={handleReplay}
              className="min-h-[32px] px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-sans font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Animation</span>
            </button>
          </div>
        </div>

        <div className="relative min-h-[280px] sm:min-h-[310px] w-full bg-white overflow-hidden">
          {/* Mock target site underneath the Preloader reveal */}
          <div className="relative z-0 h-full min-h-[280px] sm:min-h-[310px] p-6 sm:p-8 flex flex-col justify-between bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.08),transparent_48%)]">
            <div className="flex items-center justify-between gap-4">
              <Logo variant="light" size="sm" />
              <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                Production Hero Revealed
              </span>
            </div>

            <div className="max-w-lg space-y-2 py-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Post-Reveal Experience
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950 tracking-tight">
                We solve the operational bottlenecks behind critical software.
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {config.enabled
                  ? "Click Replay Animation to preview enter -> hold -> reveal, or click Inspect Cover while adjusting styling."
                  : "Preloader is currently disabled for public routes. Toggle above or replay here to preview."}
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-100 pt-3">
              <span>VARIANT: {config.variant}</span>
              <span>COUNTER: {config.counterPosition}</span>
            </div>
          </div>

          <Preloader
            key={previewKey}
            loading={previewLoading}
            variant={config.variant}
            position="absolute"
            theme={config.theme}
            bgColor={config.bgColor}
            textColor={config.textColor}
            duration={config.duration}
            holdDuration={config.holdDuration}
            exitDuration={config.exitDuration}
            loadingText={config.loadingText}
            stairCount={config.stairCount}
            stairsRevealFrom={config.stairsRevealFrom}
            stairsRevealDirection={config.stairsRevealDirection}
            slideDirection={config.slideDirection}
            counterPosition={config.counterPosition}
            showPercentageSign={config.showPercentageSign}
            showProgressBar={config.showProgressBar}
            progressBarPosition={config.progressBarPosition}
            textFadeThreshold={config.textFadeThreshold}
            grain={config.grain}
            backdropBlur={config.backdropBlur}
            respectReducedMotion={config.respectReducedMotion}
            reducedMotionFallback={config.reducedMotionFallback}
            zIndex={20}
            ariaLabel="Previewing Preloader configuration"
            headerContent={
              config.showLogo ? (
                <Logo variant={isLightPreviewSurface ? "light" : "dark"} size="md" />
              ) : undefined
            }
          />
        </div>
      </div>

      {/* 6 Boolean Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {toggles.map((toggle) => (
          <button
            key={toggle.key}
            type="button"
            role="switch"
            aria-checked={toggle.checked}
            onClick={() =>
              onChange({ [toggle.key]: !toggle.checked } as Partial<PreloaderConfig>)
            }
            className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
              toggle.checked
                ? "bg-slate-950 text-white border-slate-900 shadow-xs"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">{toggle.label}</div>
              <div
                className={`text-[10px] truncate ${
                  toggle.checked ? "text-slate-300" : "text-slate-500"
                }`}
              >
                {toggle.hint}
              </div>
            </div>
            <span
              className={`w-8 h-4.5 rounded-full p-0.5 transition-colors shrink-0 ${
                toggle.checked ? "bg-blue-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                  toggle.checked ? "translate-x-3.5" : "translate-x-0"
                }`}
              />
            </span>
          </button>
        ))}
      </div>

      {/* Transition Variant Segmented Selector */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
        <span
          id="preloader-variant-label"
          className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
        >
          Reveal Variant
        </span>
        <div
          role="group"
          aria-labelledby="preloader-variant-label"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5"
        >
          {VARIANT_OPTIONS.map((option) => {
            const isSelected = config.variant === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ variant: option.value })}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-950 text-white border-slate-900 shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="text-xs font-semibold">{option.label}</div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  {option.hint}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Variant-Specific Geometry Controls */}
      {config.variant === "stairs" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-blue-50/50 border border-blue-200/60">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs gap-2">
              <label htmlFor="preloader-stairCount" className="font-semibold text-slate-700">
                Stair Columns
              </label>
              <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                {config.stairCount}
              </span>
            </div>
            <input
              id="preloader-stairCount"
              type="range"
              min={3}
              max={20}
              step={1}
              value={config.stairCount}
              onChange={(e) => onChange({ stairCount: parseInt(e.target.value, 10) })}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Reveal Wave From</span>
            <div className="grid grid-cols-3 gap-1.5">
              {STAIR_ORIGINS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={config.stairsRevealFrom === item.value}
                  onClick={() => onChange({ stairsRevealFrom: item.value })}
                  className={`min-h-[34px] px-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    config.stairsRevealFrom === item.value
                      ? "bg-slate-950 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-700">Column Travel</span>
            <div className="grid grid-cols-2 gap-1.5">
              {STAIR_DIRECTIONS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={config.stairsRevealDirection === item.value}
                  onClick={() => onChange({ stairsRevealDirection: item.value })}
                  className={`min-h-[34px] px-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    config.stairsRevealDirection === item.value
                      ? "bg-slate-950 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {config.variant === "slide" && (
        <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200/60 space-y-2">
          <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
            Slide Exit Direction
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SLIDE_DIRECTIONS.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={config.slideDirection === item.value}
                onClick={() => onChange({ slideDirection: item.value })}
                className={`min-h-[36px] px-3 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  config.slideDirection === item.value
                    ? "bg-slate-950 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                Slide {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Copy & Positioning Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
          <label
            htmlFor="preloader-loading-text"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
          >
            Loading Sequence Text
          </label>
          <input
            id="preloader-loading-text"
            type="text"
            maxLength={120}
            value={config.loadingText}
            onChange={(e) => onChange({ loadingText: e.target.value })}
            placeholder="Engineering systems built to endure"
            className="w-full min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-900"
          />
          <p className="text-[11px] text-slate-500">
            Revealed word-by-word with blur-to-sharp entrance during countdown.
          </p>
        </div>

        <div className="lg:col-span-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
          <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
            Counter Anchor Position
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {COUNTER_POSITIONS.map((pos) => (
              <button
                key={pos.value}
                type="button"
                aria-pressed={config.counterPosition === pos.value}
                onClick={() => onChange({ counterPosition: pos.value })}
                className={`min-h-[34px] px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.counterPosition === pos.value
                    ? "bg-slate-950 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {pos.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Progress Track & Motion
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {BAR_POSITIONS.map((pos) => (
                <button
                  key={pos.value}
                  type="button"
                  aria-pressed={config.progressBarPosition === pos.value}
                  onClick={() => onChange({ progressBarPosition: pos.value })}
                  className={`min-h-[32px] px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                    config.progressBarPosition === pos.value
                      ? "bg-slate-950 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {REDUCED_FALLBACKS.map((fb) => (
              <button
                key={fb.value}
                type="button"
                aria-pressed={config.reducedMotionFallback === fb.value}
                onClick={() => onChange({ reducedMotionFallback: fb.value })}
                className={`min-h-[32px] px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.reducedMotionFallback === fb.value
                    ? "bg-slate-950 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {fb.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6 Timing & Surface Optics Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SLIDERS.map((spec) => {
          const val = config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center justify-between text-xs gap-2">
                <label
                  htmlFor={`preloader-${spec.key}`}
                  className="font-semibold text-slate-700"
                >
                  {spec.label}
                </label>
                <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {Number(val).toFixed(spec.decimals)}
                  {spec.suffix}
                </span>
              </div>
              <input
                id={`preloader-${spec.key}`}
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={val}
                onChange={(e) =>
                  onChange({
                    [spec.key]: parseFloat(e.target.value),
                  } as Partial<PreloaderConfig>)
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      {/* Theme Preset & Custom Color Pickers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
          <span className="block text-xs font-semibold text-slate-700 uppercase tracking-wide">
            Surface Theme
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={config.theme === opt.value}
                onClick={() => handleThemeSelect(opt.value)}
                className={`min-h-[36px] px-2 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  config.theme === opt.value
                    ? "bg-slate-950 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {COLORS.map((spec) => {
          const displayedHex = colorDrafts[spec.key] ?? config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`preloader-${spec.key}-hex`}
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
                >
                  {spec.label}
                </label>
                <span className="text-[11px] text-slate-500">{spec.hint}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  id={`preloader-${spec.key}-picker`}
                  type="color"
                  aria-label={`${spec.label} Picker`}
                  value={toColorInputHex(config[spec.key], spec.fallback)}
                  onChange={(e) => {
                    clearColorDraft(spec.key);
                    onChange({ [spec.key]: e.target.value } as Partial<PreloaderConfig>);
                  }}
                  className="w-10 h-9 p-0.5 rounded-lg border border-slate-200 bg-white cursor-pointer shrink-0"
                />
                <input
                  id={`preloader-${spec.key}-hex`}
                  type="text"
                  value={displayedHex}
                  onChange={(e) => handleHexTextChange(spec.key, e.target.value)}
                  onBlur={() => clearColorDraft(spec.key)}
                  placeholder={spec.fallback}
                  className="w-full min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900"
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400">
        Changes persist automatically to PostgreSQL and apply to first-time public visitors across all routes (disabled inside /admin).
      </p>
    </div>
  );
}
