'use client';

import React from 'react';
import { Check } from 'lucide-react';
import Button from '@/components/ui/Button';
import { ClipReveal, ScrollStage } from '@/components/motion-primitives';

export interface CTABannerProps {
  enabled?: boolean;
  highlights?: string[];
  badge?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  className?: string;
}

export function CTABanner({
  enabled = true,
  highlights: propHighlights,
  title = "Discuss your upcoming software roadmap",
  subtitle,
  description = "Tell us what you are building or migrating. An engineering lead will review your note and reply the same day.",
  buttonText = "Book a call",
  buttonHref = "/contact",
  secondaryCtaText = "See case studies",
  secondaryCtaHref = "/work",
  className = "",
}: CTABannerProps) {
  const displayDescription = subtitle || description;

  if (enabled === false) {
    return null;
  }

  const highlights =
    propHighlights !== undefined
      ? propHighlights
      : [
          "Code authored in your repository",
          "Direct access to senior engineers",
          "Weekly staging builds",
        ];

  return (
    <div className={`max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-20 ${className}`.trim()}>
      <ScrollStage>
        <div className="rounded-2xl sm:rounded-3xl bg-slate-950 text-white p-6 sm:p-10 lg:p-14 border border-slate-800 hover:border-slate-700 transition-colors duration-300">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 lg:gap-12">
            <div className="max-w-2xl">
              <ClipReveal duration={0.6}>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-white leading-[1.12] [text-wrap:balance]">
                  {title}
                </h2>
              </ClipReveal>

              <ClipReveal delay={0.08} duration={0.58}>
                <p className="mt-4 font-sans text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed [text-wrap:pretty]">
                  {displayDescription}
                </p>
              </ClipReveal>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 lg:pb-1">
              <Button
                href={buttonHref}
                variant="inverted"
                size="lg"
                className="w-full sm:w-auto"
              >
                {buttonText}
              </Button>
              {secondaryCtaText && (
                <Button
                  href={secondaryCtaHref}
                  variant="outline-dark"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  {secondaryCtaText}
                </Button>
              )}
            </div>
          </div>

          {highlights.length > 0 && (
          <div className="mt-10 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-8 text-sm sm:text-base text-slate-200">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <Check className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          )}
        </div>
      </ScrollStage>
    </div>
  );
}

export default CTABanner;
