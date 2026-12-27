'use client';

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";

export const EASE_ARCHITECTURAL = [0.16, 1, 0.3, 1] as const;

/**
 * Triggers once an element enters or nears the viewport, using both IntersectionObserver
 * and scroll/resize checks so headings and sections never remain stranded at initial state.
 */
function useRevealTriggered(
  ref: React.RefObject<HTMLElement | null>,
  immediate = false
): boolean {
  const [shown, setShown] = useState(immediate);

  useEffect(() => {
    if (shown || immediate) return;
    const el = ref.current;
    if (!el) return;

    const reveal = () => setShown(true);
    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 1.05) {
        reveal();
      }
    };

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight)) {
                reveal();
              }
            },
            { rootMargin: "120px 0px" }
          )
        : null;

    observer?.observe(el);
    const frameId = requestAnimationFrame(checkPosition);
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition, { passive: true });

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    };
  }, [ref, shown, immediate]);

  return shown;
}

interface RevealProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate"> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
}

/** Smooth hardware-composited section/block entrance triggered cleanly in viewport or on fast scroll. */
export function Reveal({
  children,
  delay = 0,
  duration = 0.65,
  y = 26,
  className,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRevealTriggered(ref);
  const initialY = Math.min(y, 16);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0.92, y: initialY }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0.92, y: initialY }}
      transition={{ duration, delay: shown ? delay : 0, ease: EASE_ARCHITECTURAL }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface ClipRevealProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  immediate?: boolean;
}

/** Masked kinetic line wipe inspired by Swiss-editorial split-text reveals. */
export function ClipReveal({
  children,
  delay = 0,
  duration = 0.68,
  className = "",
  immediate = false,
}: ClipRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRevealTriggered(ref, immediate);
  const initialY = immediate ? 0 : 10;

  return (
    <div ref={ref} className={className}>
      <motion.div
        initial={immediate ? false : { y: initialY, opacity: 0.92 }}
        animate={shown ? { y: 0, opacity: 1 } : { y: initialY, opacity: 0.92 }}
        transition={{ duration, delay: shown ? delay : 0, ease: EASE_ARCHITECTURAL }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollStageProps {
  children: React.ReactNode;
  expandToFull?: boolean;
  className?: string;
}

/** Scroll-scrubbed spatial expansion stage; expands card clip to full bleed mid-viewport when `expandToFull` is set. */
export function ScrollStage({ children, expandToFull = false, className = "" }: ScrollStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: expandToFull ? ["start 92%", "start 44%"] : ["start 96%", "start 28%"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [expandToFull ? 0.96 : 0.935, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [expandToFull ? 28 : 36, 0]);
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    ["inset(0% 4% 0% 4% round 28px)", "inset(0% 0% 0% 0% round 0px)"]
  );

  if (reducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={expandToFull ? { clipPath, scale, y } : { scale, y }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ParallaxFrameProps {
  children: React.ReactNode;
  distance?: number;
  className?: string;
}

/** Scroll-linked vertical drift inside an overflow-clipped media stage. */
export function ParallaxFrame({
  children,
  distance = 22,
  className = "",
}: ParallaxFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`.trim()}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

interface StaggerGroupProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate"> {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
}

/** Stagger coordinator for grid cards, metrics, and ordered feature rows. */
export function StaggerGroup({
  children,
  staggerDelay = 0.08,
  className,
  ...props
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useRevealTriggered(ref);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={shown ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  y?: number;
  className?: string;
}

/** Child item paired with StaggerGroup for coordinated entrance motion. */
export function StaggerItem({
  children,
  y = 26,
  className,
  ...props
}: StaggerItemProps) {
  const initialY = Math.min(y, 14);
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0.92, y: initialY },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.62, ease: EASE_ARCHITECTURAL },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface KineticHeadingProps {
  text: string;
  highlight?: string;
  tone?: "light" | "dark";
  as?: "h2" | "h3";
  className?: string;
}

/** Staggered word-wave editorial heading with optional Factual Cobalt gradient highlight phrase. */
export function KineticHeading({
  text,
  highlight,
  tone = "light",
  as = "h2",
  className = "",
}: KineticHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const shown = useRevealTriggered(ref);
  const prefersReduced = useReducedMotion();
  const Tag = as;

  const cleanHighlight = highlight?.trim();
  const lowerText = text.toLowerCase();
  const highlightIdx = cleanHighlight ? lowerText.indexOf(cleanHighlight.toLowerCase()) : -1;

  const prefix = highlightIdx >= 0 ? text.slice(0, highlightIdx) : text;
  const matched = highlightIdx >= 0 ? text.slice(highlightIdx, highlightIdx + (cleanHighlight?.length ?? 0)) : "";
  const suffix = highlightIdx >= 0 ? text.slice(highlightIdx + (cleanHighlight?.length ?? 0)) : "";

  const segments: Array<{ words: string[]; highlighted: boolean }> = [
    { words: prefix.split(/\s+/).filter(Boolean), highlighted: false },
    { words: matched.split(/\s+/).filter(Boolean), highlighted: true },
    { words: suffix.split(/\s+/).filter(Boolean), highlighted: false },
  ];

  const highlightClass =
    tone === "dark" ? "text-blue-400" : "text-blue-600";

  const flatWords: Array<{ word: string; highlighted: boolean }> = segments.flatMap((seg) =>
    seg.words.map((word) => ({ word, highlighted: seg.highlighted }))
  );

  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {flatWords.map((item, globalIdx) => (
        <React.Fragment key={`${globalIdx}-${item.word}`}>
          <motion.span
            aria-hidden="true"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0.92, y: 10 }}
            animate={
              shown || prefersReduced
                ? { opacity: 1, y: 0 }
                : { opacity: 0.92, y: 10 }
            }
            transition={{
              duration: prefersReduced ? 0 : 0.46,
              delay: shown && !prefersReduced ? Math.min(globalIdx * 0.028, 0.36) : 0,
              ease: EASE_ARCHITECTURAL,
            }}
            className={`inline-block ${item.highlighted ? highlightClass : ""}`}
          >
            {item.word}
          </motion.span>
          {globalIdx < flatWords.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}
