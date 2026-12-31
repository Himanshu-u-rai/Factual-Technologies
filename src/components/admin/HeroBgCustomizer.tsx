"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import ImageUploadButton from "@/components/admin/ImageUploadButton";
import { sanitizeSafeUrl } from "@/lib/admin-types";
import {
  DEFAULT_HERO_BG,
  isDarkHexColor,
  sanitizeHexColor,
  type HeroContent,
  type HeroHeightPreset,
  type HeroMediaFit,
  type HeroMediaPosition,
  type HeroMediaType,
  type HeroTextAlign,
  type HeroTextTone,
  type HeroTextVertical,
} from "@/lib/site-defaults";

interface HeroBgCustomizerProps {
  hero: HeroContent;
  onChange: (updates: Partial<HeroContent>) => void;
  onReset: () => void;
}

const BG_PRESETS = [
  { hex: "#ffffff", label: "White" },
  { hex: "#f8fafc", label: "Slate 50" },
  { hex: "#0f172a", label: "Slate 900" },
  { hex: "#060913", label: "Midnight" },
];

const OVERLAY_PRESETS = [
  { hex: "#060913", label: "Midnight" },
  { hex: "#0f172a", label: "Slate 900" },
  { hex: "#1e3a8a", label: "Cobalt" },
  { hex: "#000000", label: "Black" },
];

const FIT_OPTIONS: Array<{ id: HeroMediaFit; label: string; hint: string }> = [
  { id: "cover", label: "Cover", hint: "Fill & crop" },
  { id: "contain", label: "Fit Inside", hint: "No crop" },
  { id: "fill", label: "Stretch", hint: "Exact box" },
];

const HEIGHT_OPTIONS: Array<{ id: HeroHeightPreset; label: string }> = [
  { id: "compact", label: "Compact" },
  { id: "standard", label: "Standard" },
  { id: "tall", label: "Tall" },
  { id: "full", label: "Full Screen" },
];

const TEXT_TONE_OPTIONS: Array<{ id: HeroTextTone; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "dark", label: "Dark Text" },
  { id: "light", label: "Light Text" },
];

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : fallback;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export default function HeroBgCustomizer({ hero, onChange, onReset }: HeroBgCustomizerProps) {
  const mediaType: HeroMediaType =
    hero.mediaType === "image" || hero.mediaType === "video" ? hero.mediaType : "none";
  const mediaFit: HeroMediaFit =
    hero.mediaFit === "contain" || hero.mediaFit === "fill" ? hero.mediaFit : "cover";
  const mediaPosition: HeroMediaPosition =
    hero.mediaPosition === "top" ||
    hero.mediaPosition === "bottom" ||
    hero.mediaPosition === "left" ||
    hero.mediaPosition === "right"
      ? hero.mediaPosition
      : "center";
  const bgColor = sanitizeHexColor(hero.mediaBgColor, DEFAULT_HERO_BG.mediaBgColor);
  const overlayColor = sanitizeHexColor(hero.mediaOverlayColor, DEFAULT_HERO_BG.mediaOverlayColor);
  const overlay = clampNum(hero.mediaOverlay, 0, 85, DEFAULT_HERO_BG.mediaOverlay);
  const blur = clampNum(hero.mediaBlur, 0, 16, DEFAULT_HERO_BG.mediaBlur);
  const zoom = clampNum(hero.mediaZoom, 100, 140, DEFAULT_HERO_BG.mediaZoom);
  const textTone: HeroTextTone =
    hero.heroTextTone === "light" || hero.heroTextTone === "dark" ? hero.heroTextTone : "auto";
  const heightPreset: HeroHeightPreset =
    hero.heroHeight === "compact" || hero.heroHeight === "tall" || hero.heroHeight === "full"
      ? hero.heroHeight
      : "standard";
  const textAlign: HeroTextAlign =
    hero.heroTextAlign === "left" || hero.heroTextAlign === "right" ? hero.heroTextAlign : "center";
  const textVertical: HeroTextVertical =
    hero.heroTextVertical === "top" || hero.heroTextVertical === "bottom"
      ? hero.heroTextVertical
      : "center";
  const videoAutoplay = hero.mediaVideoAutoplay !== false;
  const videoMuted = hero.mediaVideoMuted !== false;
  const videoLoop = hero.mediaVideoLoop !== false;

  const previewUrl = mediaType === "none" ? "" : sanitizeSafeUrl(hero.mediaUrl,"");
  const hasPreviewMedia = mediaType !== "none" && Boolean(previewUrl);
  const useLightText =
    textTone === "light" ? true : textTone === "dark" ? false : hasPreviewMedia || isDarkHexColor(bgColor);

  const headlineColor = hero.headlineColor ? sanitizeHexColor(hero.headlineColor,"") : "";
  const subtitleColor = hero.subtitleColor ? sanitizeHexColor(hero.subtitleColor,"") : "";
  const primaryBtnBg = hero.primaryBtnBg ? sanitizeHexColor(hero.primaryBtnBg,"") : "";
  const primaryBtnText = hero.primaryBtnText ? sanitizeHexColor(hero.primaryBtnText,"") : "";
  const secondaryBtnBg = hero.secondaryBtnBg ? sanitizeHexColor(hero.secondaryBtnBg,"") : "";
  const secondaryBtnText = hero.secondaryBtnText ? sanitizeHexColor(hero.secondaryBtnText,"") : "";
  const secondaryBtnBorder = hero.secondaryBtnBorder
    ? sanitizeHexColor(hero.secondaryBtnBorder,"")
    : "";

  const COLOR_OVERRIDE_FIELDS: Array<{
    key:
      |"headlineColor"
      |"subtitleColor"
      |"primaryBtnBg"
      |"primaryBtnText"
      |"secondaryBtnBg"
      |"secondaryBtnText"
      |"secondaryBtnBorder";
    label: string;
    value: string;
    fallbackSwatch: string;
  }> = [
    { key: "headlineColor", label: "Headline Text", value: headlineColor, fallbackSwatch: useLightText ? "#ffffff" : "#020617" },
    { key: "subtitleColor", label: "Subtitle Text", value: subtitleColor, fallbackSwatch: useLightText ? "#f1f5f9" : "#475569" },
    { key: "primaryBtnBg", label: "Primary Button Bg", value: primaryBtnBg, fallbackSwatch: useLightText ? "#ffffff" : "#020617" },
    { key: "primaryBtnText", label: "Primary Button Text", value: primaryBtnText, fallbackSwatch: useLightText ? "#020617" : "#ffffff" },
    { key: "secondaryBtnBg", label: "Secondary Button Bg", value: secondaryBtnBg, fallbackSwatch: useLightText ? "#0f172a" : "#ffffff" },
    { key: "secondaryBtnText", label: "Secondary Button Text", value: secondaryBtnText, fallbackSwatch: useLightText ? "#ffffff" : "#1e293b" },
    { key: "secondaryBtnBorder", label: "Secondary Button Border", value: secondaryBtnBorder, fallbackSwatch: useLightText ? "#94a3b8" : "#cbd5e1" },
  ];

  const fitClass =
    mediaFit === "contain" ? "object-contain" : mediaFit === "fill" ? "object-fill" : "object-cover";
  const posClass =
    mediaPosition === "top"
      ? "object-top"
      : mediaPosition === "bottom"
        ? "object-bottom"
        : mediaPosition === "left"
          ? "object-left"
          : mediaPosition === "right"
            ? "object-right"
            : "object-center";

  const previewAspectClass =
    heightPreset === "compact"
      ? "h-[180px]"
      : heightPreset === "tall"
        ? "h-[280px]"
        : heightPreset === "full"
          ? "h-[310px]"
          : "h-[230px]";

  const mediaStyle: React.CSSProperties = {
    transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
    filter: blur > 0 ? `blur(${blur}px)` : undefined,
  };

  return (
    <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Hero Background Customizer
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Control solid color, optional image or video background, sizing, blur, zoom, overlay, text contrast, and height.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Background
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Background Source */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Background Source
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: "none", label: "Solid Color" },
                { id: "image", label: "Image" },
                { id: "video", label: "Video" },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ mediaType: opt.id })}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    mediaType === opt.id
                      ? "bg-slate-950 text-white border-slate-950"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Solid Background Color */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-700 block">
                  Base Background Color
                </label>
                <p className="text-xs text-slate-500 mt-0.5">
                  Shown directly in Solid mode, or behind letterboxed Fit Inside media.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {BG_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    title={preset.label}
                    aria-label={`Set background color ${preset.label}`}
                    onClick={() => onChange({ mediaBgColor: preset.hex })}
                    className={`w-6 h-6 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                      bgColor.toLowerCase() === preset.hex ? "ring-2 ring-blue-600 ring-offset-1 border-slate-400" : "border-slate-300"
                    }`}
                    style={{ backgroundColor: preset.hex }}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick hero base background color"
                value={bgColor.length === 7 ? bgColor : "#ffffff"}
                onChange={(e) => onChange({ mediaBgColor: e.target.value })}
                className="w-10 h-10 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={hero.mediaBgColor ?? bgColor}
                onChange={(e) => onChange({ mediaBgColor: e.target.value })}
                placeholder="#ffffff"
                className="flex-1 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>
          </div>

          {/* 3. Media Inputs */}
          {mediaType !== "none" && (
            <div className="space-y-5 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  {mediaType === "image" ? "Background Image Path / URL" : "Background Video Path / URL"}
                </label>
                <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                  <input
                    type="text"
                    value={hero.mediaUrl || ""}
                    onChange={(e) => onChange({ mediaUrl: e.target.value })}
                    placeholder={
                      mediaType === "image"
                        ? "/projects/jewelflows-showcase.png or https://..."
                        : "https://.../hero-bg.mp4 or /videos/hero-bg.mp4"
                    }
                    className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                  {mediaType === "image" && (
                    <ImageUploadButton
                      onUploaded={(url) => onChange({ mediaType: "image", mediaUrl: url })}
                    />
                  )}
                </div>
                {mediaType === "video" && (
                  <p className="text-xs text-slate-500">
                    Direct MP4 or WebM URL (image uploader supports JPEG/PNG/WebP/AVIF up to 1.8 MB).
                  </p>
                )}
              </div>

              {/* Fit Mode */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Sizing / Fit Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {FIT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ mediaFit: opt.id })}
                      className={`min-h-[48px] px-3 py-1.5 rounded-lg border text-center transition-colors cursor-pointer ${
                        mediaFit === opt.id
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <span className="block text-xs font-semibold">{opt.label}</span>
                      <span
                        className={`block text-xs mt-0.5 ${
                          mediaFit === opt.id ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {opt.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Position */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Focal Position
                  </label>
                  <select
                    value={mediaPosition}
                    onChange={(e) => onChange({ mediaPosition: e.target.value as HeroMediaPosition })}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
                  >
                    <option value="center">Center</option>
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">
                    {mediaType === "image" ? "Alt Text" : "Video Label"}
                  </label>
                  <input
                    type="text"
                    value={hero.mediaAlt || ""}
                    onChange={(e) => onChange({ mediaAlt: e.target.value })}
                    placeholder={mediaType === "image" ? "Optional description" : "Screen-reader label"}
                    className="w-full min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </div>
              </div>

              {/* Zoom & Blur Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-700">
                      Zoom / Scale
                    </label>
                    <span className="tabular-nums font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {zoom}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={140}
                    step={2}
                    value={zoom}
                    onChange={(e) => onChange({ mediaZoom: parseInt(e.target.value, 10) })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-semibold text-slate-700">
                      Background Blur
                    </label>
                    <span className="tabular-nums font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200">
                      {blur}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={16}
                    step={1}
                    value={blur}
                    onChange={(e) => onChange({ mediaBlur: parseInt(e.target.value, 10) })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>

              {/* Overlay Color + Opacity */}
              <div className="space-y-3 pt-1 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-slate-700">
                    Overlay Tint & Opacity
                  </label>
                  <div className="flex items-center gap-1.5">
                    {OVERLAY_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        title={preset.label}
                        aria-label={`Set overlay color ${preset.label}`}
                        onClick={() => onChange({ mediaOverlayColor: preset.hex })}
                        className={`w-6 h-6 rounded-full border cursor-pointer transition-transform hover:scale-110 ${
                          overlayColor.toLowerCase() === preset.hex ? "ring-2 ring-blue-600 ring-offset-1 border-slate-400" : "border-slate-300"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_1fr] gap-3 items-center">
                  <input
                    type="color"
                    aria-label="Pick hero overlay tint color"
                    value={overlayColor.length === 7 ? overlayColor : "#060913"}
                    onChange={(e) => onChange({ mediaOverlayColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={hero.mediaOverlayColor ?? overlayColor}
                    onChange={(e) => onChange({ mediaOverlayColor: e.target.value })}
                    placeholder="#060913"
                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">Opacity</span>
                      <span className="tabular-nums font-semibold text-slate-800">{overlay}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={85}
                      step={5}
                      value={overlay}
                      onChange={(e) => onChange({ mediaOverlay: parseInt(e.target.value, 10) })}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Video Playback Toggles */}
              {mediaType === "video" && (
                <div className="space-y-2 pt-1 border-t border-slate-200">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Video Playback
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {([
                      { key: "mediaVideoAutoplay", label: "Autoplay", active: videoAutoplay },
                      { key: "mediaVideoMuted", label: "Muted", active: videoMuted },
                      { key: "mediaVideoLoop", label: "Loop", active: videoLoop },
                    ] as const).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onChange({ [item.key]: !item.active })}
                        className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          item.active
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {item.label}: {item.active ? "On" : "Off"}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    Browsers require Muted enabled for reliable Autoplay.
                  </p>
                </div>
              )}

              {hero.mediaUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      mediaType: "none",
                      mediaUrl: "",
                      mediaAlt: "",
                    })
                  }
                  className="text-xs font-semibold text-slate-600 hover:text-slate-950 underline underline-offset-4 cursor-pointer"
                >
                  Remove {mediaType} and switch to solid color
                </button>
              )}
            </div>
          )}

          {/* 4. Text Tone & Section Height */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Text & Button Contrast
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {TEXT_TONE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ heroTextTone: opt.id })}
                    className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      textTone === opt.id
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Hero Section Height
              </label>
              <select
                value={heightPreset}
                onChange={(e) => onChange({ heroHeight: e.target.value as HeroHeightPreset })}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-sm bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
              >
                {HEIGHT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4b. Text Position (3x3 Grid) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-700">
                Text &amp; Button Position
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pick any corner, edge, or center inside the hero ({textVertical} · {textAlign}).
              </p>
            </div>
            <div
              role="group"
              aria-label="Hero text position grid"
              className="grid grid-cols-3 gap-1.5 p-1.5 rounded-xl bg-white border border-slate-200 w-[132px] shrink-0"
            >
              {(["top","center","bottom"] as HeroTextVertical[]).map((v) =>
                (["left","center","right"] as HeroTextAlign[]).map((h) => {
                  const selected = textVertical === v && textAlign === h;
                  return (
                    <button
                      key={`${v}-${h}`}
                      type="button"
                      title={`${v} ${h}`}
                      aria-label={`Align hero text ${v} ${h}`}
                      aria-pressed={selected}
                      onClick={() => onChange({ heroTextVertical: v, heroTextAlign: h })}
                      className={`h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                        selected
                          ? "bg-slate-950 text-white"
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          selected ? "bg-white" : "bg-current"
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* 5. Custom Text & Button Colors */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-700">
                Custom Text &amp; Button Colors
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Optional overrides. Leave empty or click Auto to follow the contrast preset above.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {COLOR_OVERRIDE_FIELDS.map((field) => {
                const rawVal = hero[field.key] ?? "";
                const swatchHex = field.value.length === 7 ? field.value : field.fallbackSwatch;
                return (
                  <div key={field.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-medium text-slate-700">
                        {field.label}
                      </label>
                      {rawVal && (
                        <button
                          type="button"
                          onClick={() => onChange({ [field.key]: "" })}
                          className="text-xs font-medium text-slate-500 hover:text-slate-950 underline underline-offset-2 cursor-pointer"
                        >
                          Auto
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label={`Pick ${field.label}`}
                        value={swatchHex}
                        onChange={(e) => onChange({ [field.key]: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5 shrink-0"
                      />
                      <input
                        type="text"
                        value={rawVal}
                        onChange={(e) => onChange({ [field.key]: e.target.value })}
                        placeholder="Auto"
                        className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Live Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-700">
              Live Hero Preview
            </span>
            <span className="text-xs font-mono text-slate-500">
              {heightPreset} · {mediaType === "none" ? bgColor : `${mediaFit} · ${zoom}%`}
            </span>
          </div>

          <div
            className={`relative rounded-xl border border-slate-200 overflow-hidden ${previewAspectClass} flex p-5 transition-[height] duration-200 ${
              textVertical === "top"
                ? "items-start"
                : textVertical === "bottom"
                  ? "items-end"
                  : "items-center"
            } ${
              textAlign === "left"
                ? "justify-start"
                : textAlign === "right"
                  ? "justify-end"
                  : "justify-center"
            }`}
            style={{ backgroundColor: bgColor }}
          >
            {hasPreviewMedia && (
              <>
                {mediaType === "video" ? (
                  <video
                    src={previewUrl}
                    autoPlay={videoAutoplay}
                    muted={videoMuted}
                    loop={videoLoop}
                    playsInline
                    className={`absolute inset-0 w-full h-full ${fitClass} ${posClass}`}
                    style={mediaStyle}
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewUrl}
                    alt={hero.mediaAlt || "Hero preview"}
                    className={`absolute inset-0 w-full h-full ${fitClass} ${posClass}`}
                    style={mediaStyle}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: overlayColor, opacity: overlay / 100 }}
                />
              </>
            )}

            <div
              className={`relative z-10 max-w-sm ${
                textAlign === "left"
                  ? "text-left"
                  : textAlign === "right"
                    ? "text-right"
                    : "text-center"
              }`}
            >
              <p
                style={headlineColor ? { color: headlineColor } : undefined}
                className={`font-display text-xl font-semibold tracking-tight leading-tight ${
                  headlineColor ? "" : useLightText ? "text-white" : "text-slate-950"
                }`}
              >
                {hero.headlinePrefix || "We solve"}
              </p>
              <p
                style={headlineColor ? { color: headlineColor } : undefined}
                className={`font-display text-xl font-semibold tracking-tight leading-tight ${
                  headlineColor ? "" : useLightText ? "text-white" : "text-slate-950"
                }`}
              >
                {hero.rotatingPhrases?.[0] || "legacy bottlenecks"}
              </p>
              <p
                style={subtitleColor ? { color: subtitleColor } : undefined}
                className={`text-xs mt-2 line-clamp-2 leading-relaxed ${
                  subtitleColor ? "" : useLightText ? "text-slate-100" : "text-slate-600"
                }`}
              >
                {hero.subtitle || "Clear copy and centered CTA preview."}
              </p>
              <div
                className={`mt-4 flex items-center gap-2 ${
                  textAlign === "left"
                    ? "justify-start"
                    : textAlign === "right"
                      ? "justify-end"
                      : "justify-center"
                }`}
              >
                <span
                  style={{
                    ...(primaryBtnBg ? { backgroundColor: primaryBtnBg } : {}),
                    ...(primaryBtnText ? { color: primaryBtnText } : {}),
                  }}
                  className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                    primaryBtnBg || primaryBtnText
                      ? `${primaryBtnBg ? "" : useLightText ? "bg-white" : "bg-slate-950"} ${
                          primaryBtnText ? "" : useLightText ? "text-slate-950" : "text-white"
                        }`
                      : useLightText
                        ? "bg-white text-slate-950"
                        : "bg-slate-950 text-white"
                  }`}
                >
                  {hero.primaryCtaText || "Book a call"}
                </span>
                {hero.secondaryCtaText && (
                  <span
                    style={{
                      ...(secondaryBtnBg ? { backgroundColor: secondaryBtnBg } : {}),
                      ...(secondaryBtnText ? { color: secondaryBtnText } : {}),
                      ...(secondaryBtnBorder ? { borderColor: secondaryBtnBorder } : {}),
                    }}
                    className={`inline-flex items-center px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                      useLightText
                        ? `${secondaryBtnBorder ? "" : "border-white/40"} ${secondaryBtnText ? "" : "text-white"}`
                        : `${secondaryBtnBorder ? "" : "border-slate-300"} ${secondaryBtnText ? "" : "text-slate-800"} ${secondaryBtnBg ? "" : "bg-white/80"}`
                    }`}
                  >
                    {hero.secondaryCtaText}
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 px-1">
            Preview updates live as you tweak controls. Changes auto-save automatically across the live site.
          </p>
        </div>
      </div>
    </div>
  );
}
