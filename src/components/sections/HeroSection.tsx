'use client';

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Button from "@/components/ui/Button";
import {
  ClipReveal,
  EASE_ARCHITECTURAL,
  TextLoop,
} from "@/components/motion-primitives";
import { sanitizeSafeUrl } from "@/lib/admin-types";
import {
  DEFAULT_HERO_BG,
  isDarkHexColor,
  sanitizeHexColor,
  type HeroHeightPreset,
  type HeroMediaFit,
  type HeroMediaPosition,
  type HeroTextAlign,
  type HeroTextTone,
  type HeroTextVertical,
} from "@/lib/site-defaults";
import { useSiteContent } from "@/lib/site-store";

export interface HeroSectionProps {
  className?: string;
}

const FIT_CLASS_BY_MODE: Record<HeroMediaFit, string> = {
  cover: "object-cover",
  contain: "object-contain",
  fill: "object-fill",
};

const POSITION_CLASS_BY_KEY: Record<HeroMediaPosition, string> = {
  center: "object-center",
  top: "object-top",
  bottom: "object-bottom",
  left: "object-left",
  right: "object-right",
};

const HEIGHT_CLASS_BY_PRESET: Record<HeroHeightPreset, string> = {
  compact: "lg:min-h-[56vh]",
  standard: "lg:min-h-[76vh]",
  tall: "lg:min-h-[92vh]",
  full: "min-h-[100svh]",
};

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === "number" ? value : fallback;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function HeroSection({ className = "" }: HeroSectionProps) {
  const { content } = useSiteContent();
  const hero = content.hero;
  const phrases =
    hero.rotatingPhrases && hero.rotatingPhrases.length > 0
      ? hero.rotatingPhrases
      : ["legacy bottlenecks", "broken workflows", "disconnected data", "costly downtime"];

  const mediaType =
    hero.mediaType === "image" || hero.mediaType === "video" ? hero.mediaType : "none";
  const mediaUrl = mediaType === "none" ? "" : sanitizeSafeUrl(hero.mediaUrl, "");
  const hasMedia = mediaType !== "none" && Boolean(mediaUrl);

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
  const mediaOverlay = clampNum(hero.mediaOverlay, 0, 85, DEFAULT_HERO_BG.mediaOverlay);
  const mediaBlur = clampNum(hero.mediaBlur, 0, 16, DEFAULT_HERO_BG.mediaBlur);
  const mediaZoom = clampNum(hero.mediaZoom, 100, 140, DEFAULT_HERO_BG.mediaZoom);
  const videoAutoplay = hero.mediaVideoAutoplay !== false;
  const videoMuted = hero.mediaVideoMuted !== false;
  const videoLoop = hero.mediaVideoLoop !== false;
  const textTone: HeroTextTone =
    hero.heroTextTone === "light" || hero.heroTextTone === "dark" ? hero.heroTextTone : "auto";
  const heroHeight: HeroHeightPreset =
    hero.heroHeight === "compact" || hero.heroHeight === "tall" || hero.heroHeight === "full"
      ? hero.heroHeight
      : "standard";
  const textAlign: HeroTextAlign =
    hero.heroTextAlign === "left" || hero.heroTextAlign === "right" ? hero.heroTextAlign : "center";
  const textVertical: HeroTextVertical =
    hero.heroTextVertical === "top" || hero.heroTextVertical === "bottom"
      ? hero.heroTextVertical
      : "center";
  const verticalClass =
    textVertical === "top"
      ? "justify-start"
      : textVertical === "bottom"
        ? "justify-end"
        : "justify-center";
  const boxAlignClass =
    textAlign === "left" ? "mr-auto" : textAlign === "right" ? "ml-auto" : "mx-auto";
  const flexAlignClass =
    textAlign === "left"
      ? "items-start text-left"
      : textAlign === "right"
        ? "items-end text-right"
        : "items-center text-center";
  const textAlignClass =
    textAlign === "left" ? "text-left" : textAlign === "right" ? "text-right" : "text-center";
  const ctaJustifyClass =
    textAlign === "left"
      ? "justify-start"
      : textAlign === "right"
        ? "justify-end"
        : "justify-center";

  const useLightText =
    textTone === "light" ? true : textTone === "dark" ? false : hasMedia || isDarkHexColor(bgColor);

  const headlineColor = hero.headlineColor ? sanitizeHexColor(hero.headlineColor, "") : "";
  const subtitleColor = hero.subtitleColor ? sanitizeHexColor(hero.subtitleColor, "") : "";
  const primaryBtnBg = hero.primaryBtnBg ? sanitizeHexColor(hero.primaryBtnBg, "") : "";
  const primaryBtnText = hero.primaryBtnText ? sanitizeHexColor(hero.primaryBtnText, "") : "";
  const secondaryBtnBg = hero.secondaryBtnBg ? sanitizeHexColor(hero.secondaryBtnBg, "") : "";
  const secondaryBtnText = hero.secondaryBtnText ? sanitizeHexColor(hero.secondaryBtnText, "") : "";
  const secondaryBtnBorder = hero.secondaryBtnBorder
    ? sanitizeHexColor(hero.secondaryBtnBorder, "")
    : "";
  const primaryBtnStyle: React.CSSProperties | undefined =
    primaryBtnBg || primaryBtnText
      ? {
          ...(primaryBtnBg ? { backgroundColor: primaryBtnBg, borderColor: primaryBtnBg } : {}),
          ...(primaryBtnText ? { color: primaryBtnText } : {}),
        }
      : undefined;
  const secondaryBtnStyle: React.CSSProperties | undefined =
    secondaryBtnBg || secondaryBtnText || secondaryBtnBorder
      ? {
          ...(secondaryBtnBg ? { backgroundColor: secondaryBtnBg } : {}),
          ...(secondaryBtnText ? { color: secondaryBtnText } : {}),
          ...(secondaryBtnBorder ? { borderColor: secondaryBtnBorder } : {}),
        }
      : undefined;

  const mediaClasses = `absolute inset-0 w-full h-full ${FIT_CLASS_BY_MODE[mediaFit]} ${POSITION_CLASS_BY_KEY[mediaPosition]}`;
  const mediaStyle: React.CSSProperties = {
    transform: mediaZoom !== 100 ? `scale(${mediaZoom / 100})` : undefined,
    filter: mediaBlur > 0 ? `blur(${mediaBlur}px)` : undefined,
  };

  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  if (hero.enabled === false) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      style={{ backgroundColor: bgColor }}
      className={`relative ${HEIGHT_CLASS_BY_PRESET[heroHeight]} flex flex-col ${verticalClass} overflow-hidden ${className}`.trim()}
    >
      {hasMedia && (
        <>
          <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
            {mediaType === "video" ? (
              <video
                src={mediaUrl}
                autoPlay={videoAutoplay}
                muted={videoMuted}
                loop={videoLoop}
                playsInline
                aria-label={hero.mediaAlt || "Hero background video"}
                className={mediaClasses}
                style={mediaStyle}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={mediaUrl}
                alt={hero.mediaAlt || ""}
                className={mediaClasses}
                style={mediaStyle}
              />
            )}
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 z-[1] pointer-events-none"
            style={{ backgroundColor: overlayColor, opacity: mediaOverlay / 100 }}
          />
        </>
      )}

      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-6 sm:px-10 lg:px-14 pt-24 pb-12 sm:pt-34 sm:pb-24">
        <div className={`max-w-4xl ${boxAlignClass}`}>
          <motion.div
            style={isDesktop && !prefersReduced ? { y: textY } : undefined}
            className={`flex flex-col ${flexAlignClass} z-10 will-change-transform`}
          >
            {hero.eyebrow?.trim() && (
              <p
                style={subtitleColor ? { color: subtitleColor } : undefined}
                className={`mb-4 text-xs sm:text-sm font-medium ${
                  subtitleColor ? "" : useLightText ? "text-slate-200" : "text-slate-600"
                }`}
              >
                {hero.eyebrow}
              </p>
            )}
            <h1
              style={headlineColor ? { color: headlineColor } : undefined}
              className={`font-display text-[34px] sm:text-6xl md:text-7xl lg:text-[50px] xl:text-[58px] 2xl:text-[62px] font-semibold tracking-tight leading-[1.08] ${textAlignClass} ${
                headlineColor ? "" : useLightText ? "text-white" : "text-slate-950"
              }`}
            >
              <ClipReveal immediate duration={0.6}>
                <span>{hero.headlinePrefix || "We solve"}</span>
              </ClipReveal>
              <ClipReveal immediate delay={0.08} duration={0.65} className="mt-1 sm:mt-2">
                <span
                  style={headlineColor ? { color: headlineColor } : undefined}
                  className={`block ${headlineColor ? "" : useLightText ? "text-white" : "text-slate-950"}`}
                >
                  <TextLoop
                    className="block !whitespace-normal lg:!whitespace-nowrap"
                    interval={3.2}
                    transition={{ type: "spring", stiffness: 900, damping: 80, mass: 10 }}
                  >
                    {phrases.map((phrase, idx) => (
                      <span key={idx}>{phrase}</span>
                    ))}
                  </TextLoop>
                </span>
              </ClipReveal>
            </h1>

            <ClipReveal immediate delay={0.14} duration={0.62} className={`mt-6 max-w-xl xl:max-w-2xl ${boxAlignClass}`}>
              <p
                style={subtitleColor ? { color: subtitleColor } : undefined}
                className={`font-sans font-normal text-base sm:text-lg leading-relaxed ${textAlignClass} [text-wrap:pretty] ${
                  subtitleColor ? "" : useLightText ? "text-slate-100" : "text-slate-600"
                }`}
              >
                {hero.subtitle ||
                  "When templates and quick prototypes hit production walls, our senior engineers solve the hard technical bottlenecks slowing your business down."}
              </p>
            </ClipReveal>

            <motion.div
              initial={{ opacity: 1, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.18, ease: EASE_ARCHITECTURAL }}
              className={`mt-8 flex flex-col sm:flex-row items-stretch sm:items-center ${ctaJustifyClass} gap-3 w-full sm:w-auto`}
            >
              {hero.primaryCtaText && (
                <Button
                  href={sanitizeSafeUrl(hero.primaryCtaLink, "/contact")}
                  variant={useLightText ? "inverted" : "primary"}
                  size="lg"
                  style={primaryBtnStyle}
                  className="w-full sm:w-auto justify-center"
                >
                  {hero.primaryCtaText}
                </Button>
              )}
              {hero.secondaryCtaText && (
                <Button
                  href={sanitizeSafeUrl(hero.secondaryCtaLink, "/work")}
                  variant={useLightText ? "outline-dark" : "outline"}
                  size="lg"
                  style={secondaryBtnStyle}
                  className={`w-full sm:w-auto justify-center ${
                    useLightText && !secondaryBtnBorder
                      ? "border-white/40 text-white hover:bg-white/15 hover:border-white/70"
                      : ""
                  }`.trim()}
                >
                  {hero.secondaryCtaText}
                </Button>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
