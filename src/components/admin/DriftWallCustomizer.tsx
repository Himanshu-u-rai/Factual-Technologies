"use client";

import React, { useState } from "react";
import { RotateCcw } from "lucide-react";
import DriftWall from "@/components/ui/DriftWall";
import { techWallItems } from "@/components/ui/TechIcons";
import {
  DEFAULT_DRIFT_WALL,
  type DriftWallConfig,
  type DriftWallDirection,
} from "@/lib/site-defaults";

interface DriftWallCustomizerProps {
  config: DriftWallConfig;
  onChange: (updates: Partial<DriftWallConfig>) => void;
  onReset: () => void;
}

type NumericField =
  |"columns"
  |"tileWidth"
  |"tileHeight"
  |"gap"
  |"radius"
  |"speed"
  |"variance"
  |"tilt"
  |"turn"
  |"roll"
  |"perspective"
  |"depth"
  |"parallax"
  |"lift"
  |"fade"
  |"dim";

type BooleanField ="pauseOnHover" |"grayscale";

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
  { key: "columns", label: "Columns", min: 2, max: 8, step: 1, decimals: 0 },
  { key: "tileWidth", label: "Tile Width", min: 120, max: 280, step: 4, suffix: "px", decimals: 0 },
  { key: "tileHeight", label: "Tile Height", min: 90, max: 220, step: 2, suffix: "px", decimals: 0 },
  { key: "gap", label: "Gap", min: 0, max: 48, step: 2, suffix: "px", decimals: 0 },
  { key: "radius", label: "Radius", min: 0, max: 40, step: 1, suffix: "px", decimals: 0 },
  { key: "speed", label: "Speed", min: 0, max: 120, step: 2, decimals: 0 },
  { key: "variance", label: "Variance", min: 0, max: 1, step: 0.05, decimals: 2 },
  { key: "tilt", label: "Tilt", min: -30, max: 40, step: 1, suffix: "°", decimals: 0 },
  { key: "turn", label: "Turn", min: -30, max: 30, step: 1, suffix: "°", decimals: 0 },
  { key: "roll", label: "Roll", min: -20, max: 20, step: 1, suffix: "°", decimals: 0 },
  { key: "perspective", label: "Perspective", min: 600, max: 2400, step: 50, suffix: "px", decimals: 0 },
  { key: "depth", label: "Depth", min: 0, max: 400, step: 10, suffix: "px", decimals: 0 },
  { key: "parallax", label: "Parallax", min: 0, max: 2, step: 0.1, decimals: 1 },
  { key: "lift", label: "Lift", min: 0, max: 140, step: 4, suffix: "px", decimals: 0 },
  { key: "fade", label: "Fade", min: 0, max: 1, step: 0.05, decimals: 2 },
  { key: "dim", label: "Dim", min: 0.15, max: 1, step: 0.05, decimals: 2 },
];

const TOGGLES: Array<{ key: BooleanField; label: string; hint: string }> = [
  {
    key: "pauseOnHover",
    label: "Pause on Hover",
    hint: "Pause every drifting column while hovering wall",
  },
  {
    key: "grayscale",
    label: "Grayscale",
    hint: "Desaturate resting stack cards until hovered",
  },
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
  return DEFAULT_DRIFT_WALL.overlayColor;
}

/** Admin customizer exposing all 20 ReactBits DriftWall controls with live 3D preview. */
export default function DriftWallCustomizer({
  config,
  onChange,
  onReset,
}: DriftWallCustomizerProps) {
  const [draftOverlay, setDraftOverlay] = useState<string | null>(null);
  const displayedHex = draftOverlay ?? config.overlayColor;

  const handleHexTextChange = (rawValue: string) => {
    setDraftOverlay(rawValue);
    const trimmed = rawValue.trim();
    if (HEX_COLOR_RE.test(trimmed)) {
      onChange({ overlayColor: trimmed });
    }
  };

  return (
    <div
      id="drift-wall-customizer"
      className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            Core Technology Stack DriftWall Customizer
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tune columns, tile dimensions, 3D plane rotation, speed, hover lift, mask fade, overlay veil, and color mode.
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
            onClick={() => {
              setDraftOverlay(null);
              onReset();
            }}
            className="min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Wall</span>
          </button>
        </div>
      </div>

      {/* Section Heading Copy */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Section Headline</label>
          <input
            type="text"
            value={config.headline ?? DEFAULT_DRIFT_WALL.headline ?? ""}
            onChange={(e) => onChange({ headline: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-slate-700 block">Section Subtitle</label>
          <input
            type="text"
            value={config.subtitle ?? DEFAULT_DRIFT_WALL.subtitle ?? ""}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
          />
        </div>
      </div>

      {/* Interactive 3D DriftWall Preview */}
      <div className="rounded-xl bg-slate-50/70 border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between text-xs font-mono text-slate-500 px-4 py-2.5 border-b border-slate-200 bg-white">
          <span>
            LIVE DRIFT WALL PREVIEW · {config.columns} COLS · {config.direction.toUpperCase()}
          </span>
          <span>Hover any tile to lift &amp; pause column · 24 stack items</span>
        </div>
        <div className="h-[340px] sm:h-[380px] w-full">
          <DriftWall items={techWallItems} {...config} />
        </div>
      </div>

      {/* Overlay Color & Direction Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <label
            htmlFor="dw-overlay-hex"
            className="block text-xs font-semibold text-slate-700"
          >
            Overlay
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="dw-overlay-picker"
              type="color"
              aria-label="Overlay Color Picker"
              value={toColorInputHex(config.overlayColor)}
              onChange={(e) => {
                setDraftOverlay(null);
                onChange({ overlayColor: e.target.value });
              }}
              className="w-10 h-9 p-0.5 rounded-lg border border-slate-200 bg-white cursor-pointer shrink-0"
            />
            <input
              id="dw-overlay-hex"
              type="text"
              value={displayedHex}
              onChange={(e) => handleHexTextChange(e.target.value)}
              onBlur={() => setDraftOverlay(null)}
              placeholder="#f1f5f9"
              className="w-full min-h-[36px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-900"
            />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <label
            htmlFor="dw-direction"
            className="block text-xs font-semibold text-slate-700"
          >
            Direction
          </label>
          <select
            id="dw-direction"
            value={config.direction}
            onChange={(e) =>
              onChange({ direction: e.target.value as DriftWallDirection })
            }
            className="w-full min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-900 capitalize cursor-pointer"
          >
            <option value="up">Up</option>
            <option value="down">Down</option>
          </select>
        </div>
      </div>

      {/* 16 Range Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SLIDERS.map((spec) => {
          const val = config[spec.key];
          return (
            <div
              key={spec.key}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <label htmlFor={`dw-${spec.key}`} className="font-semibold text-slate-700">
                  {spec.label}
                </label>
                <span className="tabular-nums font-semibold text-slate-800 bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {Number(val).toFixed(spec.decimals)}
                  {spec.suffix || ""}
                </span>
              </div>
              <input
                id={`dw-${spec.key}`}
                type="range"
                min={spec.min}
                max={spec.max}
                step={spec.step}
                value={val}
                onChange={(e) =>
                  onChange({
                    [spec.key]: parseFloat(e.target.value),
                  } as Partial<DriftWallConfig>)
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      {/* 2 Behavior Switches */}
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
                onChange({ [toggle.key]: !enabled } as Partial<DriftWallConfig>)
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

      {config.speed === DEFAULT_DRIFT_WALL.speed && (
        <p className="text-xs text-slate-400">
          Changes persist automatically to PostgreSQL and sync to the live Core Technology Stack wall on the homepage.
        </p>
      )}
    </div>
  );
}
