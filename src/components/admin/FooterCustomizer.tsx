"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import {
  DEFAULT_BACK_TO_TOP,
  DEFAULT_FOOTER,
  sanitizeHexColor,
  type BackToTopConfig,
  type FooterConfig,
} from "@/lib/site-defaults";

interface FooterCustomizerProps {
  footer: FooterConfig;
  backToTop: BackToTopConfig;
  onChangeFooter: (updates: Partial<FooterConfig>) => void;
  onResetFooter: () => void;
  onChangeBackToTop: (updates: Partial<BackToTopConfig>) => void;
  onResetBackToTop: () => void;
}

function ToggleBtn({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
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

export default function FooterCustomizer({
  footer,
  backToTop,
  onChangeFooter,
  onResetFooter,
  onChangeBackToTop,
  onResetBackToTop,
}: FooterCustomizerProps) {
  return (
    <div className="space-y-6">
      {/* Footer Visibility & Labels */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Footer Sections &amp; Labels
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Turn footer columns on or off without deleting links, and edit section headings.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ToggleBtn
              label="Show Footer"
              active={footer.enabled}
              onClick={() => onChangeFooter({ enabled: !footer.enabled })}
            />
            <button
              type="button"
              onClick={onResetFooter}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <ToggleBtn label="Social Icons" active={footer.showSocials} onClick={() => onChangeFooter({ showSocials: !footer.showSocials })} />
          <ToggleBtn label="Company Links" active={footer.showNavColumn} onClick={() => onChangeFooter({ showNavColumn: !footer.showNavColumn })} />
          <ToggleBtn label="Capabilities" active={footer.showCapabilitiesColumn} onClick={() => onChangeFooter({ showCapabilitiesColumn: !footer.showCapabilitiesColumn })} />
          <ToggleBtn label="Products" active={footer.showProductsColumn} onClick={() => onChangeFooter({ showProductsColumn: !footer.showProductsColumn })} />
          <ToggleBtn label="Office & Email" active={footer.showOfficeColumn} onClick={() => onChangeFooter({ showOfficeColumn: !footer.showOfficeColumn })} />
          <ToggleBtn label="Legal Links" active={footer.showLegalLinks} onClick={() => onChangeFooter({ showLegalLinks: !footer.showLegalLinks })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {([
            { key: "navHeading", label: "Company Heading" },
            { key: "capabilitiesHeading", label: "Capabilities Heading" },
            { key: "productsHeading", label: "Products Heading" },
            { key: "officeHeading", label: "Office Heading" },
            { key: "privacyLabel", label: "Privacy Link Label" },
            { key: "termsLabel", label: "Terms Link Label" },
            { key: "consentLabel", label: "Consent Link Label" },
            { key: "contactLabel", label: "Contact Link Label" },
          ] as const).map((field) => (
            <div key={field.key} className="space-y-1">
              <label className="text-xs font-medium text-slate-600 block">{field.label}</label>
              <input
                type="text"
                value={footer[field.key]}
                onChange={(e) => onChangeFooter({ [field.key]: e.target.value })}
                placeholder={DEFAULT_FOOTER[field.key]}
                className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              />
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">Top Statement &amp; Wordmark</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edit the closing call-to-action banner and the oversized footer wordmark.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {([
              { key: "ctaEyebrow", label: "Top Eyebrow", span: "" },
              { key: "ctaHeadline", label: "Top Headline", span: "lg:col-span-2" },
              { key: "ctaLinkLabel", label: "CTA Link Label", span: "" },
              { key: "ctaHref", label: "CTA Route", span: "" },
              { key: "wordmark", label: "Footer Wordmark", span: "" },
            ] as const).map((field) => (
              <div key={field.key} className={`space-y-1 ${field.span}`}>
                <label className="text-xs font-medium text-slate-600 block">{field.label}</label>
                <input
                  type="text"
                  value={footer[field.key]}
                  onChange={(e) => onChangeFooter({ [field.key]: e.target.value })}
                  placeholder={DEFAULT_FOOTER[field.key]}
                  className={`w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    field.key === "ctaHref" ? "font-mono" : ""
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Back to Top Button */}
      <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Back-to-Top Floating Button
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Toggle the scroll-to-top button, scroll trigger distance, and button colors.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ToggleBtn
              label="Show Button"
              active={backToTop.enabled}
              onClick={() => onChangeBackToTop({ enabled: !backToTop.enabled })}
            />
            <button
              type="button"
              onClick={onResetBackToTop}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-medium text-slate-700">Scroll Trigger</label>
              <span className="tabular-nums font-semibold text-slate-800">{backToTop.threshold}px</span>
            </div>
            <input
              type="range"
              min={100}
              max={1200}
              step={50}
              value={backToTop.threshold}
              onChange={(e) => onChangeBackToTop({ threshold: parseInt(e.target.value, 10) })}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Button Background</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick back to top background color"
                value={sanitizeHexColor(backToTop.bgColor, DEFAULT_BACK_TO_TOP.bgColor).slice(0, 7)}
                onChange={(e) => onChangeBackToTop({ bgColor: e.target.value })}
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5 shrink-0"
              />
              <input
                type="text"
                value={backToTop.bgColor}
                onChange={(e) => onChangeBackToTop({ bgColor: e.target.value })}
                className="flex-1 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 block">Arrow Color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Pick back to top arrow color"
                value={sanitizeHexColor(backToTop.iconColor, DEFAULT_BACK_TO_TOP.iconColor).slice(0, 7)}
                onChange={(e) => onChangeBackToTop({ iconColor: e.target.value })}
                className="w-9 h-9 rounded-lg border border-slate-200 bg-white cursor-pointer p-0.5 shrink-0"
              />
              <input
                type="text"
                value={backToTop.iconColor}
                onChange={(e) => onChangeBackToTop({ iconColor: e.target.value })}
                className="flex-1 min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono bg-white text-slate-900"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
