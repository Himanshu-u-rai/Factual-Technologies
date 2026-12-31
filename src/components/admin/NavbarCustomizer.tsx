"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import Logo from "@/components/ui/Logo";
import {
  DEFAULT_NAVBAR,
  sanitizeHexColor,
  type NavbarConfig,
  type NavbarDockPosition,
  type SiteMetaContent,
} from "@/lib/site-defaults";

interface NavbarCustomizerProps {
  config: NavbarConfig;
  onChange: (updates: Partial<NavbarConfig>) => void;
  onReset: () => void;
  meta?: SiteMetaContent;
  onChangeMeta?: (updates: Partial<SiteMetaContent>) => void;
}

function ColorRow({
  label,
  value,
  fallback,
  onChange,
}: {
  label: string;
  value: string;
  fallback: string;
  onChange: (hex: string) => void;
}) {
  const safe = sanitizeHexColor(value, fallback);
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-slate-700 block">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`Pick ${label}`}
          value={safe.length === 7 ? safe : fallback}
          onChange={(e) => onChange(e.target.value)}
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5 shrink-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={fallback}
          className="flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        />
      </div>
    </div>
  );
}

function TogglePill({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
        active
          ? "bg-slate-950 text-white border-slate-950"
          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
      }`}
    >
      {label}: {active ? "On" : "Off"}
    </button>
  );
}

const DOCK_POSITIONS: Array<{ id: NavbarDockPosition; label: string }> = [
  { id: "bottom-left", label: "Left" },
  { id: "bottom-center", label: "Center" },
  { id: "bottom-right", label: "Right" },
];

export default function NavbarCustomizer({ config, onChange, onReset, meta, onChangeMeta }: NavbarCustomizerProps) {
  const dockJustify =
    config.dockPosition === "bottom-left"
      ? "justify-start"
      : config.dockPosition === "bottom-right"
        ? "justify-end"
        : "justify-center";

  return (
    <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Navbar &amp; Floating Dock Customizer
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Customize colors, sizing, position, labels, logo tone, and visibility for the top bar, announcement strip, bottom dock, and pop-out menu. Edit menu routes in Navbar Routes below.
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Navbar
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 1. TOP BAR */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-900">
                Top Header Bar
              </h3>
              <div className="flex flex-wrap gap-2">
                <TogglePill
                  label="Show"
                  active={config.showTopBar}
                  onToggle={() => onChange({ showTopBar: !config.showTopBar })}
                />
                <TogglePill
                  label="Border"
                  active={config.topBarShowBorder}
                  onToggle={() => onChange({ topBarShowBorder: !config.topBarShowBorder })}
                />
                <TogglePill
                  label="Blur"
                  active={config.topBarBlur}
                  onToggle={() => onChange({ topBarBlur: !config.topBarBlur })}
                />
                <TogglePill
                  label="CTA"
                  active={config.showTopCta}
                  onToggle={() => onChange({ showTopCta: !config.showTopCta })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ColorRow
                label="Background"
                value={config.topBarBg}
                fallback={DEFAULT_NAVBAR.topBarBg}
                onChange={(v) => onChange({ topBarBg: v })}
              />
              <ColorRow
                label="Border Color"
                value={config.topBarBorder}
                fallback={DEFAULT_NAVBAR.topBarBorder}
                onChange={(v) => onChange({ topBarBorder: v })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Logo Variant</label>
                <div className="grid grid-cols-2 gap-2">
                  {(["light","dark"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onChange({ topBarLogoVariant: v })}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        config.topBarLogoVariant === v
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {v === "light" ? "Dark Ink (Light BG)" : "White Ink (Dark BG)"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-slate-700">Vertical Padding</label>
                  <span className="tabular-nums font-semibold text-slate-800">
                    {config.topBarPaddingY}px
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={24}
                  step={1}
                  value={config.topBarPaddingY}
                  onChange={(e) => onChange({ topBarPaddingY: parseInt(e.target.value, 10) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            {config.showTopCta && (
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 block">CTA Text</label>
                    <input
                      type="text"
                      value={config.topCtaText}
                      onChange={(e) => onChange({ topCtaText: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 block">CTA Link</label>
                    <input
                      type="text"
                      value={config.topCtaHref}
                      onChange={(e) => onChange({ topCtaHref: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ColorRow
                    label="CTA Background"
                    value={config.topCtaBg}
                    fallback={DEFAULT_NAVBAR.topCtaBg}
                    onChange={(v) => onChange({ topCtaBg: v })}
                  />
                  <ColorRow
                    label="CTA Text Color"
                    value={config.topCtaTextColor}
                    fallback={DEFAULT_NAVBAR.topCtaTextColor}
                    onChange={(v) => onChange({ topCtaTextColor: v })}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2. ANNOUNCEMENT STRIP (CONTENT + COLORS) */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-slate-900">
                  Announcement Strip
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Control visibility, message text, link target, and colors for the top banner.
                </p>
              </div>
              {onChangeMeta && (
                <TogglePill
                  label="Show Strip"
                  active={Boolean(meta?.announcementEnabled)}
                  onToggle={() => onChangeMeta({ announcementEnabled: !meta?.announcementEnabled })}
                />
              )}
            </div>
            {onChangeMeta && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-slate-700 block">Announcement Text</label>
                  <input
                    type="text"
                    value={meta?.announcementText || ""}
                    onChange={(e) => onChangeMeta({ announcementText: e.target.value })}
                    placeholder="Now booking discovery calls for upcoming builds"
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-slate-700 block">Target Link URL</label>
                  <input
                    type="text"
                    value={meta?.announcementLink || ""}
                    onChange={(e) => onChangeMeta({ announcementLink: e.target.value })}
                    placeholder="/contact"
                    className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ColorRow
                label="Strip Background"
                value={config.announcementBg}
                fallback={DEFAULT_NAVBAR.announcementBg}
                onChange={(v) => onChange({ announcementBg: v })}
              />
              <ColorRow
                label="Strip Text Color"
                value={config.announcementTextColor}
                fallback={DEFAULT_NAVBAR.announcementTextColor}
                onChange={(v) => onChange({ announcementTextColor: v })}
              />
            </div>
          </div>

          {/* 3. BOTTOM FLOATING DOCK */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-900">
                Bottom Floating Dock
              </h3>
              <TogglePill
                label="Show Dock"
                active={config.showBottomDock}
                onToggle={() => onChange({ showBottomDock: !config.showBottomDock })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Brand Label</label>
                <input
                  type="text"
                  value={config.dockLabel}
                  onChange={(e) => onChange({ dockLabel: e.target.value })}
                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Menu Label</label>
                <input
                  type="text"
                  value={config.dockMenuText}
                  onChange={(e) => onChange({ dockMenuText: e.target.value })}
                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Close Label</label>
                <input
                  type="text"
                  value={config.dockCloseText}
                  onChange={(e) => onChange({ dockCloseText: e.target.value })}
                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ColorRow
                label="Dock Background"
                value={config.dockBg}
                fallback={DEFAULT_NAVBAR.dockBg}
                onChange={(v) => onChange({ dockBg: v })}
              />
              <ColorRow
                label="Dock Text Color"
                value={config.dockTextColor}
                fallback={DEFAULT_NAVBAR.dockTextColor}
                onChange={(v) => onChange({ dockTextColor: v })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Dock Position</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {DOCK_POSITIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChange({ dockPosition: opt.id })}
                      className={`min-h-[36px] px-2 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        config.dockPosition === opt.id
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-slate-700">Dock Max Width</label>
                  <span className="tabular-nums font-semibold text-slate-800">
                    {config.dockMaxWidth}px
                  </span>
                </div>
                <input
                  type="range"
                  min={260}
                  max={440}
                  step={4}
                  value={config.dockMaxWidth}
                  onChange={(e) => onChange({ dockMaxWidth: parseInt(e.target.value, 10) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 block">Dock Icon Variant</label>
              <div className="grid grid-cols-2 gap-2">
                {(["dark","light"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onChange({ dockLogoVariant: v })}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                      config.dockLogoVariant === v
                        ? "bg-slate-950 text-white border-slate-950"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {v === "dark" ? "White Icon (Dark Dock)" : "Dark Icon (Light Dock)"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. POP-OUT MENU PANEL */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
            <h3 className="text-xs font-semibold text-slate-900">
              Pop-Out Menu Panel
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 block">Menu Heading</label>
                <input
                  type="text"
                  value={config.menuHeading}
                  onChange={(e) => onChange({ menuHeading: e.target.value })}
                  className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                />
              </div>
              <div className="flex flex-wrap gap-2 items-end">
                <TogglePill
                  label="Work Count"
                  active={config.menuShowProjectCount}
                  onToggle={() =>
                    onChange({ menuShowProjectCount: !config.menuShowProjectCount })
                  }
                />
                <TogglePill
                  label="Menu CTA"
                  active={config.menuShowCta}
                  onToggle={() => onChange({ menuShowCta: !config.menuShowCta })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ColorRow
                label="Panel Background"
                value={config.menuBg}
                fallback={DEFAULT_NAVBAR.menuBg}
                onChange={(v) => onChange({ menuBg: v })}
              />
              <ColorRow
                label="Link Text"
                value={config.menuTextColor}
                fallback={DEFAULT_NAVBAR.menuTextColor}
                onChange={(v) => onChange({ menuTextColor: v })}
              />
              <ColorRow
                label="Muted Labels"
                value={config.menuMutedColor}
                fallback={DEFAULT_NAVBAR.menuMutedColor}
                onChange={(v) => onChange({ menuMutedColor: v })}
              />
              <ColorRow
                label="Active Accent"
                value={config.menuAccentColor}
                fallback={DEFAULT_NAVBAR.menuAccentColor}
                onChange={(v) => onChange({ menuAccentColor: v })}
              />
            </div>

            {config.menuShowCta && (
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 block">Menu CTA Text</label>
                    <input
                      type="text"
                      value={config.menuCtaText}
                      onChange={(e) => onChange({ menuCtaText: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs bg-white text-slate-900"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700 block">Menu CTA Link</label>
                    <input
                      type="text"
                      value={config.menuCtaHref}
                      onChange={(e) => onChange({ menuCtaHref: e.target.value })}
                      className="w-full min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ColorRow
                    label="Menu CTA Bg"
                    value={config.menuCtaBg}
                    fallback={DEFAULT_NAVBAR.menuCtaBg}
                    onChange={(v) => onChange({ menuCtaBg: v })}
                  />
                  <ColorRow
                    label="Menu CTA Text"
                    value={config.menuCtaTextColor}
                    fallback={DEFAULT_NAVBAR.menuCtaTextColor}
                    onChange={(v) => onChange({ menuCtaTextColor: v })}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
              <TogglePill
                label="Connect Links"
                active={config.menuShowConnect}
                onToggle={() => onChange({ menuShowConnect: !config.menuShowConnect })}
              />
              <TogglePill
                label="Email"
                active={config.menuShowEmail}
                onToggle={() => onChange({ menuShowEmail: !config.menuShowEmail })}
              />
              <TogglePill
                label="Studio"
                active={config.menuShowStudio}
                onToggle={() => onChange({ menuShowStudio: !config.menuShowStudio })}
              />
            </div>
          </div>
        </div>

        {/* Right Live Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-slate-700">
              Live Navbar Preview
            </span>
            <span className="text-xs font-mono text-slate-500">{config.dockPosition}</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-100 overflow-hidden flex flex-col justify-between min-h-[340px]">
            {/* Top Bar Preview */}
            {config.showTopBar ? (
              <div>
                {(!meta || meta.announcementEnabled) && (
                <div
                  className="text-center text-xs font-medium py-1 px-3"
                  style={{
                    backgroundColor: sanitizeHexColor(
                      config.announcementBg,
                      DEFAULT_NAVBAR.announcementBg
                    ),
                    color: sanitizeHexColor(
                      config.announcementTextColor,
                      DEFAULT_NAVBAR.announcementTextColor
                    ),
                  }}
                >
                  {meta?.announcementText || "Announcement strip preview"}
                </div>
                )}
                <div
                  className={`px-4 flex items-center justify-between gap-2 ${
                    config.topBarShowBorder ? "border-b" : ""
                  }`}
                  style={{
                    backgroundColor: sanitizeHexColor(config.topBarBg, DEFAULT_NAVBAR.topBarBg),
                    borderColor: sanitizeHexColor(
                      config.topBarBorder,
                      DEFAULT_NAVBAR.topBarBorder
                    ),
                    paddingTop: `${Math.max(8, Math.min(20, config.topBarPaddingY))}px`,
                    paddingBottom: `${Math.max(8, Math.min(20, config.topBarPaddingY))}px`,
                  }}
                >
                  <Logo size="sm" variant={config.topBarLogoVariant} />
                  {config.showTopCta && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap"
                      style={{
                        backgroundColor: sanitizeHexColor(
                          config.topCtaBg,
                          DEFAULT_NAVBAR.topCtaBg
                        ),
                        color: sanitizeHexColor(
                          config.topCtaTextColor,
                          DEFAULT_NAVBAR.topCtaTextColor
                        ),
                      }}
                    >
                      {config.topCtaText || "Book a call"}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-3 text-center text-xs text-slate-500 border-b border-dashed border-slate-300">
                Top bar hidden
              </div>
            )}

            {/* Open Menu + Dock Preview */}
            <div className={`p-4 flex flex-col gap-3 items-stretch`}>
              {config.showBottomDock ? (
                <div className={`flex ${dockJustify}`}>
                  <div className="w-[230px] space-y-2">
                    <div
                      className="rounded-xl border border-slate-200 shadow-md p-3.5 space-y-2"
                      style={{
                        backgroundColor: sanitizeHexColor(config.menuBg, DEFAULT_NAVBAR.menuBg),
                      }}
                    >
                      {config.menuHeading && (
                        <p
                          className="text-xs font-medium"
                          style={{
                            color: sanitizeHexColor(
                              config.menuMutedColor,
                              DEFAULT_NAVBAR.menuMutedColor
                            ),
                          }}
                        >
                          {config.menuHeading}
                        </p>
                      )}
                      <div className="space-y-1 text-xs font-semibold">
                        <div
                          style={{
                            color: sanitizeHexColor(
                              config.menuAccentColor,
                              DEFAULT_NAVBAR.menuAccentColor
                            ),
                          }}
                        >
                          Services (active)
                        </div>
                        <div
                          style={{
                            color: sanitizeHexColor(
                              config.menuTextColor,
                              DEFAULT_NAVBAR.menuTextColor
                            ),
                          }}
                        >
                          Work{config.menuShowProjectCount ? " (3)" : ""}
                        </div>
                        <div
                          style={{
                            color: sanitizeHexColor(
                              config.menuTextColor,
                              DEFAULT_NAVBAR.menuTextColor
                            ),
                          }}
                        >
                          About
                        </div>
                      </div>
                      {config.menuShowCta && (
                        <span
                          className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold"
                          style={{
                            backgroundColor: sanitizeHexColor(
                              config.menuCtaBg,
                              DEFAULT_NAVBAR.menuCtaBg
                            ),
                            color: sanitizeHexColor(
                              config.menuCtaTextColor,
                              DEFAULT_NAVBAR.menuCtaTextColor
                            ),
                          }}
                        >
                          {config.menuCtaText || "Book a call"}
                        </span>
                      )}
                    </div>

                    <div
                      className="h-11 rounded-full px-4 flex items-center justify-between shadow-lg"
                      style={{
                        backgroundColor: sanitizeHexColor(config.dockBg, DEFAULT_NAVBAR.dockBg),
                        color: sanitizeHexColor(
                          config.dockTextColor,
                          DEFAULT_NAVBAR.dockTextColor
                        ),
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <Logo
                          size="sm"
                          variant={config.dockLogoVariant}
                          showText={false}
                          className="[&>div]:!h-[18px]"
                        />
                        {config.dockLabel}
                      </span>
                      <span className="text-xs font-medium">{config.dockMenuText}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 text-center text-xs text-slate-500 border border-dashed border-slate-300 rounded-xl">
                  Bottom dock hidden
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-500 px-1">
            Changes auto-save and apply globally across every public page.
          </p>
        </div>
      </div>
    </div>
  );
}
