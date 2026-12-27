"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import Masonry from "@/components/ui/Masonry";
import ImageUploadButton from "@/components/admin/ImageUploadButton";
import {
  DEFAULT_DESIGN_GALLERY_ITEMS,
  MASONRY_PRESETS,
  type DesignGalleryConfig,
  type DesignGalleryItem,
  type MasonryAnimateFrom,
  type MasonryCaptionsMode,
  type MasonryColumnsMode,
  type MasonryHoverEffect,
  type MasonryPreset,
} from "@/lib/site-defaults";

interface DesignGalleryCustomizerProps {
  config: DesignGalleryConfig;
  onChange: (updates: Partial<DesignGalleryConfig>) => void;
  onReset: () => void;
}

type NumericField =
  | "columnWidth"
  | "gap"
  | "radius"
  | "stagger"
  | "duration"
  | "bounce"
  | "parallax";

type BooleanField =
  | "blurToFocus"
  | "focusOnHover"
  | "lightbox"
  | "draggable"
  | "revealOnScroll";

interface SliderSpec {
  key: NumericField;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  decimals: number;
}

const PRESET_OPTIONS: Array<{ value: MasonryPreset; label: string }> = [
  { value: "gallery", label: "Gallery" },
  { value: "spotlight", label: "Spotlight" },
  { value: "tilt", label: "Tilt" },
  { value: "burst", label: "Burst" },
  { value: "mosaic", label: "Mosaic" },
  { value: "parallax", label: "Parallax" },
];

const COLUMNS_OPTIONS: Array<{ value: MasonryColumnsMode; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: 5, label: "5" },
  { value: 6, label: "6" },
];

const ANIMATE_FROM_OPTIONS: Array<{ value: MasonryAnimateFrom; label: string }> = [
  { value: "bottom", label: "Bottom" },
  { value: "top", label: "Top" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "center", label: "Center" },
  { value: "random", label: "Random" },
  { value: "none", label: "None" },
];

const HOVER_OPTIONS: Array<{ value: MasonryHoverEffect; label: string }> = [
  { value: "zoom", label: "Zoom" },
  { value: "lift", label: "Lift" },
  { value: "tilt", label: "Tilt" },
  { value: "none", label: "None" },
];

const CAPTION_OPTIONS: Array<{ value: MasonryCaptionsMode; label: string }> = [
  { value: "hover", label: "On Hover" },
  { value: "always", label: "Always" },
  { value: "none", label: "None" },
];

const SLIDERS: SliderSpec[] = [
  { key: "columnWidth", label: "Column Width", min: 120, max: 400, step: 10, suffix: "px", decimals: 0 },
  { key: "gap", label: "Gap", min: 0, max: 32, step: 1, suffix: "px", decimals: 0 },
  { key: "radius", label: "Radius", min: 0, max: 32, step: 1, suffix: "px", decimals: 0 },
  { key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.01, suffix: "s", decimals: 2 },
  { key: "duration", label: "Duration", min: 0.2, max: 1.5, step: 0.05, suffix: "s", decimals: 2 },
  { key: "bounce", label: "Bounce", min: 0, max: 0.8, step: 0.01, decimals: 2 },
  { key: "parallax", label: "Parallax", min: 0, max: 1, step: 0.01, decimals: 2 },
];

const SWITCHES: Array<{ key: BooleanField; label: string }> = [
  { key: "blurToFocus", label: "Blur to Focus" },
  { key: "focusOnHover", label: "Focus on Hover" },
  { key: "lightbox", label: "Lightbox" },
  { key: "draggable", label: "Draggable" },
  { key: "revealOnScroll", label: "Reveal on Scroll" },
];

const LOCAL_ASSET_LIBRARY: Array<{ label: string; path: string }> = [
  { label: "JewelFlows ERP Suite", path: "/design-work/dg-1.jpg" },
  { label: "Compliance RAG Workbench", path: "/design-work/dg-2.jpg" },
  { label: "RestroOne Kitchen Display", path: "/design-work/dg-3.jpg" },
  { label: "SancharOne Dispatch Portal", path: "/design-work/dg-4.jpg" },
  { label: "Institutional Portfolio Portal", path: "/design-work/dg-5.jpg" },
  { label: "Field Operations Dispatch App", path: "/design-work/dg-6.jpg" },
  { label: "Multi-Region Kafka Cutover", path: "/design-work/dg-7.jpg" },
  { label: "Clinical Intake Triage System", path: "/design-work/dg-8.jpg" },
  { label: "JewelFlows ERP Showcase", path: "/projects/jewelflows-showcase.png" },
  { label: "Compliance RAG Workbench", path: "/projects/regulatory-search.jpg" },
  { label: "RestroOne Kitchen Display", path: "/projects/restroone-kds.png" },
  { label: "SancharOne Dispatch Portal", path: "/projects/sancharone-dashboard.png" },
  { label: "Institutional Portfolio Portal", path: "/projects/portfolio-portal.jpg" },
  { label: "Field Operations Dispatch", path: "/projects/field-dispatch.jpg" },
  { label: "Multi-Region Kafka Pipeline", path: "/projects/cloud-pipeline.jpg" },
  { label: "Clinical Intake Triage", path: "/projects/clinical-triage.jpg" },
  { label: "Headless Retail Checkout", path: "/projects/retail-checkout.jpg" },
  { label: "JewelFlows Saved Estimate", path: "/products/demo-2026-12-02/jewelflows-saved-draft.jpg" },
  { label: "SancharOne Seat Confirmation", path: "/products/demo-2026-12-02/sancharone-booked.jpg" },
  { label: "RestroOne Order Ready", path: "/products/demo-2026-12-02/restroone-ready.jpg" },
];

/** Admin customizer exposing all 17 ReactBits Masonry controls, live interactive preview, and shot manager. */
export default function DesignGalleryCustomizer({
  config,
  onChange,
  onReset,
}: DesignGalleryCustomizerProps) {
  const [replayNonce, setReplayNonce] = useState(0);

  const applyPreset = (preset: MasonryPreset) => {
    const values = MASONRY_PRESETS[preset];
    onChange({ preset, ...values });
    setReplayNonce((n) => n + 1);
  };

  const updateItem = (idx: number, patch: Partial<DesignGalleryItem>) => {
    const next = config.items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange({ items: next });
  };

  const addItem = () => {
    if (config.items.length >= 24) return;
    const template =
      DEFAULT_DESIGN_GALLERY_ITEMS[config.items.length % DEFAULT_DESIGN_GALLERY_ITEMS.length];
    const uniqueSuffix =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().slice(0, 6)
        : String(config.items.length + 1);
    onChange({
      items: [
        ...config.items,
        {
          ...template,
          id: `dg-${Date.now()}-${uniqueSuffix}`,
        },
      ],
    });
  };

  const removeItem = (idx: number) => {
    if (config.items.length <= 1) return;
    onChange({ items: config.items.filter((_, i) => i !== idx) });
  };

  return (
    <section
      id="design-gallery-customizer"
      className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_6px_30px_rgba(2,6,23,0.03)] space-y-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            Latest Design Work (Masonry Customizer)
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Physics bin-packed showcase with FLIP Lightbox, drag-to-reorder, parallax, and all 17 Masonry controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            role="switch"
            aria-checked={config.enabled !== false}
            onClick={() => onChange({ enabled: config.enabled === false })}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
              config.enabled !== false
                ? "bg-slate-950 text-white border-slate-900"
                : "bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            <span>Visible on Home</span>
            <span
              className={`w-7 h-4 rounded-full p-0.5 transition-colors ${
                config.enabled !== false ? "bg-blue-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`block w-3 h-3 rounded-full bg-white transition-transform ${
                  config.enabled !== false ? "translate-x-3" : "translate-x-0"
                }`}
              />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
          >
            <span>Replay Entrance</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onReset();
              setReplayNonce((n) => n + 1);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Masonry
          </button>
        </div>
      </div>

      {/* Interactive Live Preview (drag tiles to persist new order directly) */}
      <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700 uppercase tracking-wider text-[11px]">
            Live Interactive Masonry Preview
          </span>
          <span>
            {config.draggable ? "Drag tiles to reorder" : "Drag disabled"} ·{" "}
            {config.lightbox ? "Click any tile to test Lightbox" : "Lightbox disabled"}
          </span>
        </div>
        <div className="max-h-[420px] overflow-y-auto pr-1 rounded-xl">
          <Masonry
            key={replayNonce}
            items={config.items}
            columns={config.columns}
            columnWidth={config.columnWidth}
            gap={config.gap}
            radius={config.radius}
            animateFrom={config.animateFrom}
            stagger={config.stagger}
            duration={config.duration}
            bounce={config.bounce}
            blurToFocus={config.blurToFocus}
            hoverEffect={config.hoverEffect}
            focusOnHover={config.focusOnHover}
            captions={config.captions}
            parallax={config.parallax}
            lightbox={config.lightbox}
            draggable={config.draggable}
            revealOnScroll={false}
            onReorder={(nextItems) => onChange({ items: nextItems })}
          />
        </div>
      </div>

      {/* Section Header Copy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Section Headline</span>
          <input
            type="text"
            value={config.headline}
            onChange={(e) => onChange({ headline: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 font-normal"
          />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Cobalt Highlight Phrase</span>
          <input
            type="text"
            value={config.gradientHighlight}
            onChange={(e) => onChange({ gradientHighlight: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 font-normal"
          />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Subtitle</span>
          <input
            type="text"
            value={config.subtitle}
            onChange={(e) => onChange({ subtitle: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 font-normal"
          />
        </label>
      </div>

      {/* 5 Selectors: Preset, Columns, Animate From, Hover Effect, Captions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Preset</span>
          <select
            value={config.preset}
            onChange={(e) => applyPreset(e.target.value as MasonryPreset)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-medium"
          >
            {PRESET_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Columns</span>
          <select
            value={String(config.columns)}
            onChange={(e) => {
              const raw = e.target.value;
              const next: MasonryColumnsMode =
                raw === "auto" ? "auto" : (Number(raw) as 2 | 3 | 4 | 5 | 6);
              onChange({ columns: next });
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-medium"
          >
            {COLUMNS_OPTIONS.map((opt) => (
              <option key={String(opt.value)} value={String(opt.value)}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Animate From</span>
          <select
            value={config.animateFrom}
            onChange={(e) => {
              onChange({ animateFrom: e.target.value as MasonryAnimateFrom });
              setReplayNonce((n) => n + 1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-medium"
          >
            {ANIMATE_FROM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Hover Effect</span>
          <select
            value={config.hoverEffect}
            onChange={(e) => onChange({ hoverEffect: e.target.value as MasonryHoverEffect })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-medium"
          >
            {HOVER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          <span>Captions</span>
          <select
            value={config.captions}
            onChange={(e) => onChange({ captions: e.target.value as MasonryCaptionsMode })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-medium"
          >
            {CAPTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* 7 Numeric Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SLIDERS.map((s) => {
          const val = config[s.key];
          return (
            <label
              key={s.key}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 space-y-2 block"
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
                value={val}
                onChange={(e) => onChange({ [s.key]: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </label>
          );
        })}
      </div>

      {/* 5 Feature Switches */}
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

      {/* Sample Shots Manager */}
      <div className="border-t border-slate-100 pt-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Showcase Frames ({config.items.length}/24)
            </h4>
            <p className="text-xs text-slate-500">
              Edit titles, aspect ratios, links, or swap product screenshots in the Masonry grid.
            </p>
          </div>
          <button
            type="button"
            onClick={addItem}
            disabled={config.items.length >= 24}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add Shot
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {config.items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-11 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                  <Image
                    src={item.img}
                    alt={item.title || "Showcase shot"}
                    fill
                    unoptimized={!item.img.startsWith("/") || item.img.startsWith("/api/media/")}
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                  placeholder="Shot title"
                  aria-label={`Shot ${idx + 1} title`}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900"
                />
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={config.items.length <= 1}
                  aria-label={`Remove shot ${item.title || idx + 1}`}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1 text-[11px] font-semibold text-slate-600">
                  <span>Pick Local Product Asset</span>
                  <select
                    value={
                      LOCAL_ASSET_LIBRARY.some((a) => a.path === item.img) ? item.img : "__custom"
                    }
                    onChange={(e) => {
                      if (e.target.value !== "__custom") {
                        updateItem(idx, { img: e.target.value });
                      }
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-normal"
                  >
                    {LOCAL_ASSET_LIBRARY.map((a) => (
                      <option key={a.path} value={a.path}>
                        {a.label}
                      </option>
                    ))}
                    <option value="__custom">Custom Path / URL</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-semibold text-slate-600">
                  <span>Image Path</span>
                  <input
                    type="text"
                    value={item.img}
                    onChange={(e) => updateItem(idx, { img: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-start gap-2">
                <ImageUploadButton
                  size="sm"
                  onUploaded={(url) => updateItem(idx, { img: url })}
                />
                <span className="text-[11px] text-slate-400 self-center">
                  JPEG, PNG, WebP, or AVIF (max 1.8 MB)
                </span>
              </div>

              <label className="block space-y-1 text-[11px] font-semibold text-slate-600">
                <span>Caption Description</span>
                <input
                  type="text"
                  value={item.description}
                  onChange={(e) => updateItem(idx, { description: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-normal"
                />
              </label>

              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1 text-[11px] font-semibold text-slate-600">
                  <span>Width hint</span>
                  <input
                    type="number"
                    min={180}
                    max={1600}
                    value={item.width}
                    onChange={(e) =>
                      updateItem(idx, { width: Math.max(180, Number(e.target.value) || 500) })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-semibold text-slate-600">
                  <span>Height hint</span>
                  <input
                    type="number"
                    min={180}
                    max={1600}
                    value={item.height}
                    onChange={(e) =>
                      updateItem(idx, { height: Math.max(180, Number(e.target.value) || 400) })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                  />
                </label>
                <label className="space-y-1 text-[11px] font-semibold text-slate-600">
                  <span>Link URL</span>
                  <input
                    type="text"
                    value={item.url || ""}
                    onChange={(e) => updateItem(idx, { url: e.target.value || undefined })}
                    placeholder="/work/..."
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 font-mono"
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
