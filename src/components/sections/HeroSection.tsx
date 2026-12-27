'use client';

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Button from "@/components/ui/Button";
import {
  ClipReveal,
  EASE_ARCHITECTURAL,
  TextLoop,
} from "@/components/motion-primitives";
import MorphingWaveAnimation from "@/components/animations/MorphingWaveAnimation";
import { useSiteContent } from "@/lib/site-store";

export interface HeroSectionProps {
  className?: string;
}

export function HeroSection({ className = "" }: HeroSectionProps) {
  const { content } = useSiteContent();
  const hero = content.hero;
  const phrases =
    hero.rotatingPhrases && hero.rotatingPhrases.length > 0
      ? hero.rotatingPhrases
      : ["legacy bottlenecks", "broken workflows", "disconnected data", "costly downtime"];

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
  const textY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const waveY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const waveScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);
  const waveRotate = useTransform(scrollYProgress, [0, 1], [0, 10]);

  // Cursor-tracked ambient tilt / spotlight inside Hero
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 140, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 140, damping: 24 });

  return (
    <section
      ref={sectionRef}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = sectionRef.current?.getBoundingClientRect();
        if (!rect) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        pointerX.set(nx * 26);
        pointerY.set(ny * 20);
      }}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
      className={`relative lg:min-h-[76vh] flex flex-col justify-center bg-transparent overflow-x-clip overflow-y-visible ${className}`.trim()}
    >
      {/* Main Content Container - 2-Column Split Layout */}
      <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-14 pt-24 pb-12 sm:pt-34 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Masked Headline & Direct CTAs with Counter-Scroll */}
          <motion.div
            style={isDesktop && !prefersReduced ? { y: textY } : undefined}
            className="lg:col-span-7 flex flex-col items-start text-left z-10 will-change-transform"
          >
            <h1 className="font-display text-[34px] sm:text-6xl md:text-7xl lg:text-[50px] xl:text-[58px] 2xl:text-[62px] font-semibold tracking-tight text-slate-950 leading-[1.08] sm:leading-[1.08] text-left pr-20 sm:pr-40 lg:pr-0">
              <ClipReveal immediate duration={0.6}>
                <span>{hero.headlinePrefix || "We solve"}</span>
              </ClipReveal>
              <ClipReveal immediate delay={0.08} duration={0.65} className="mt-1 sm:mt-2">
                <span className="block text-slate-950">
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

            <ClipReveal immediate delay={0.14} duration={0.62} className="mt-6 max-w-xl xl:max-w-2xl">
              <p className="font-sans font-normal text-base sm:text-lg leading-relaxed text-slate-600 text-left [text-wrap:pretty]">
                {hero.subtitle ||
                  "When templates and quick prototypes hit production walls, our senior engineers solve the hard technical bottlenecks slowing your business down."}
              </p>
            </ClipReveal>

            <motion.div
              initial={{ opacity: 1, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.18, ease: EASE_ARCHITECTURAL }}
              className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto"
            >
              {hero.primaryCtaText && (
                <Button
                  href={hero.primaryCtaLink || "/contact"}
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto justify-center"
                >
                  {hero.primaryCtaText}
                </Button>
              )}
              {hero.secondaryCtaText && (
                <Button
                  href={hero.secondaryCtaLink || "/work"}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto justify-center"
                >
                  {hero.secondaryCtaText}
                </Button>
              )}
            </motion.div>
          </motion.div>

          {/* Morphing Wave Animation with cursor parallax + scroll expansion */}
          {hero.showWaveAnimation !== false && (
            <motion.div
              style={{ y: waveY, scale: waveScale, rotate: waveRotate }}
              initial={{ scale: 0.94, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.78, ease: EASE_ARCHITECTURAL }}
              className="pointer-events-none select-none absolute top-24 right-7 w-20 h-20 sm:top-26 sm:right-10 sm:w-36 sm:h-36 lg:pointer-events-auto lg:static lg:col-span-5 lg:w-full lg:h-[420px] xl:h-[460px] 2xl:h-[480px] lg:pr-4 flex items-center justify-center lg:justify-end z-0 lg:z-auto opacity-90 lg:opacity-100 will-change-transform"
            >
              <motion.div
                style={{ x: smoothX, y: smoothY }}
                className="w-full h-full flex items-center justify-center lg:justify-end will-change-transform"
              >
                <MorphingWaveAnimation className="w-full h-full max-w-[520px] xl:max-w-[560px]" />
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
