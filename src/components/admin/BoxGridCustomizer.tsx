"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import ShapeGrid from "@/components/ui/ShapeGrid";
import {
  DEFAULT_BOX_GRID,
  hexToRgba,
  type BoxGridConfig,
  type ShapeGridShape,
} from "@/lib/site-defaults";

interface BoxGridCustomizerProps {
  config: BoxGridConfig;
  onChange: (updates: Partial<BoxGridConfig>) => void;
  onReset: () => void;
}

type NumericField = "cellSize" | "opacity" | "lineOpacity" | "hoverOpacity";
type ColorField = "lineColor" | "accentColor";

interface SliderSpec {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  decimals: number;
}

interface ColorSpec {
  key: ColorField;
  label: string;
  hint: string;
  placeholder: string;
  fallback: string;
}

const SHAPE_OPTIONS: Array<{ value: ShapeGridShape; label: string; hint: string }> = [
  {
    value: "cross",
    label: "Crosshatch Box Grid",
    hint: "Architectural boxes with intersection cross ticks",
  },
  {
    value: "square",
    label: "Clean Box Grid",
    hint: "Minimalist orthogonal square matrix",
  },
];

const SLIDERS: SliderSpec[] = [
  { key: "cellSize", label: "Cell Size", min: 28, max: 96, step: 2, suffix: "px", decimals: 0 },
  { key: "opacity", label: "Layer Opacity", min: 0.1, max: 1, step: 0.05, decimals: 2 },
  { key: "lineOpacity", label: "Line Opacity", min: 0.05, max: 0.6, step: 0.01, decimals: 2 },
  { key: "hoverOpacity", label: "Hover Opacity", min: 0, max: 0.3, step: 0.01, decimals: 2 },
];

const COLORS: ColorSpec[] = [
  {
    key: "lineColor",
    label: "Line Color",
    hint: "Grid lines and crosshatch ticks",
    placeholder: DEFAULT_BOX_GRID.lineColor,
    fallback: DEFAULT_BOX_GRID.lineColor,
  },
  {
    key: "accentColor",
    label: "Accent Color",
    hint: "Hover cell fill and border color",
    placeholder: DEFAULT_BOX_GRID.accentColor,
    fallback: DEFAULT_BOX_GRID.accentColor,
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

/** Admin customizer exposing all 9 global BoxGrid controls with a live interactive preview. */
export default function BoxGridCustomizer({
  config,
  onChange,
  onReset,
}: BoxGridCustomizerProps) {
  const [colorDrafts, setColorDrafts] = useState<Partial<Record<ColorField, string>>>({});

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
      onChange({ [field]: trimmed } as Partial<BoxGridConfig>);
    }
  };

  const toggles: Array<{
    key: "enabled" | "interactive";
    checked: boolean;
    label: string;
    hint: string;
  }> = [
    {
      key: "enabled",
      checked: config.enabled,
      label: config.enabled
        ? "Global Website Background Active"
        : "Global Website Background Hidden",
      hint: "Render fixed architectural box grid behind all public routes",
    },
    {
      key: "interactive",
      checked: config.interactive,
      label: config.interactive ? "Pointer Hover Trails On" : "Pointer Hover Trails Off",
      hint: "Highlight cells with decaying accent trails on cursor move",
    },
  ];

  return (
    <div
      id="box-grid-customizer"
      className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.02)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Global Website BoxGrid Customizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tune the sitewide architectural grid backdrop, cursor hover trail physics, cell dimensions, opacity, and palette across all public routes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setColorDrafts({});
            onReset();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Box Grid</span>
        </button>
      </div>

      {/* Live Interactive Preview Canvas */}
      <div className="rounded-2xl bg-slate-50/70 border border-slate-200 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 px-4 py-2.5 border-b border-slate-200/70 bg-white">
          <span>
            LIVE BOX GRID PREVIEW · {config.shape === "cross" ? "CROSSHATCH" : "SQUARE"} · {config.cellSize}PX
          </span>
          <span>
            {!config.enabled
              ? "Global background hidden on public site"
              : config.interactive
                ? "Move pointer over preview to test cursor hover trails"
                : "Static grid mode · Pointer trails paused"}
          </span>
        </div>

        <div className="relative min-h-[240px] sm:min-h-[270px] w-full bg-white overflow-hidden p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          {config.enabled && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none transition-opacity duration-150"
              style={{ opacity: config.opacity }}
            >
              <ShapeGrid
                cellSize={config.cellSize}
                shape={config.shape}
                interactive={config.interactive}
                lineColor={hexToRgba(config.lineColor, config.lineOpacity)}
                hoverFill={hexToRgba(config.accentColor, config.hoverOpacity)}
                hoverBorder={hexToRgba(
                  config.accentColor,
                  Math.min(0.65, config.hoverOpacity * 3.8)
                )}
              />
            </div>
          )}

          {/* Crisp White UI Sample Card */}
          <div className="relative z-10 max-w-sm rounded-2xl bg-white border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.06)] p-4 sm:p-5 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: config.accentColor }}
                aria-hidden="true"
              />
              <span>Public Surface Card</span>
            </div>
            <div className="text-sm font-bold text-slate-950">
              Engineering Systems &amp; Architecture
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Solid UI cards stay crisp above the fixed canvas grid while light bands reveal subtle architectural depth.
            </p>
          </div>

          {/* Dark Obsidian Chip Overlay */}
          <div className="relative z-10 self-end md:self-center rounded-2xl bg-[#050814] text-white border border-slate-800 shadow-[0_12px_30px_rgba(5,8,20,0.22)] px-4 py-3.5 space-y-1.5 min-w-[215px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Obsidian Contrast
              </span>
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: config.accentColor }}
                aria-hidden="true"
              />
            </div>
            <div className="text-xs font-semibold text-white">
              {config.enabled ? "Sitewide Grid Active" : "Sitewide Grid Hidden"}
            </div>
            <div className="text-[11px] font-mono text-slate-300 tabular-nums">
              {config.cellSize}px · {Math.round(config.opacity * 100)}% layer · {Math.round(config.lineOpacity * 100)}% line
            </div>
          </div>
        </div>
      </div>

      {/* Global Visibility & Pointer Trail Switches */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {toggles.map((toggle) => (
          <button
            key={toggle.key}
            type="button"
            role="switch"
            aria-checked={toggle.checked}
            onClick={() =>
              onChange({ [toggle.key]: !toggle.checked } as Partial<BoxGridConfig>)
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

      {/* Grid Pattern Segmented Selector */}
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2.5">
        <span
          id="bg-shape-label"
          className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
        >
          Grid Shape
        </span>
        <div
          role="group"
          aria-labelledby="bg-shape-label"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
        >
          {SHAPE_OPTIONS.map((option) => {
            const isSelected = config.shape === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ shape: option.value })}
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

      {/* 4 Numeric Range Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SLIDERS.map((spec) => {
          const val = config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center justify-between text-xs gap-2">
                <label htmlFor={`bg-${spec.key}`} className="font-semibold text-slate-700">
                  {spec.label}
                </label>
                <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {Number(val).toFixed(spec.decimals)}
                  {spec.suffix || ""}
                </span>
              </div>
              <input
                id={`bg-${spec.key}`}
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={val}
                onChange={(e) =>
                  onChange({
                    [spec.key]: parseFloat(e.target.value),
                  } as Partial<BoxGridConfig>)
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      {/* Line & Accent Color Pickers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {COLORS.map((spec) => {
          const displayedHex = colorDrafts[spec.key] ?? config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`bg-${spec.key}-hex`}
                  className="block text-xs font-semibold text-slate-700 uppercase tracking-wide"
                >
                  {spec.label}
                </label>
                <span className="text-[11px] text-slate-500">{spec.hint}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <input
                  id={`bg-${spec.key}-picker`}
                  type="color"
                  aria-label={`${spec.label} Picker`}
                  value={toColorInputHex(config[spec.key], spec.fallback)}
                  onChange={(e) => {
                    clearColorDraft(spec.key);
                    onChange({ [spec.key]: e.target.value } as Partial<BoxGridConfig>);
                  }}
                  className="w-10 h-9 p-0.5 rounded-lg border border-slate-200 bg-white cursor-pointer shrink-0"
                />
                <input
                  id={`bg-${spec.key}-hex`}
                  type="text"
                  value={displayedHex}
                  onChange={(e) => handleHexTextChange(spec.key, e.target.value)}
                  onBlur={() => clearColorDraft(spec.key)}
                  placeholder={spec.placeholder}
                  className="w-full min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900"
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-400">
        Changes persist automatically to PostgreSQL and sync to the global BoxGrid backdrop across all public pages (disabled automatically inside /admin).
      </p>
    </div>
  );
}
