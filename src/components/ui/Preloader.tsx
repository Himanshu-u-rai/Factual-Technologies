'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { isLightHexColor } from '@/lib/site-defaults';

export type PreloaderVariant = 'stairs' | 'percentage' | 'circle' | 'slide' | 'curtain';
export type PreloaderPosition = 'fixed' | 'absolute';
export type PreloaderTheme = 'auto' | 'light' | 'dark';
export type PreloaderStairsFrom = 'left' | 'right' | 'center';
export type PreloaderDirection = 'up' | 'down';
export type PreloaderSlideDirection = 'left' | 'right' | 'up' | 'down';
export type PreloaderCounterPosition =
  | 'center'
  | 'bottom-right'
  | 'top-right'
  | 'bottom-left'
  | 'top-left';

export interface PreloaderProps {
  loading: boolean;
  variant?: PreloaderVariant;
  position?: PreloaderPosition;
  duration?: number;
  loadingText?: string;
  theme?: PreloaderTheme;
  bgColor?: string;
  textColor?: string;
  exitDuration?: number;
  exitEase?: string;
  holdDuration?: number;
  animateIn?: boolean;
  grain?: number;
  stairCount?: number;
  stairsRevealFrom?: PreloaderStairsFrom;
  stairsRevealDirection?: PreloaderDirection;
  slideDirection?: PreloaderSlideDirection;
  counterPosition?: PreloaderCounterPosition;
  showPercentageSign?: boolean;
  showProgressBar?: boolean;
  progressBarPosition?: 'top' | 'bottom';
  percentageTextClassName?: string;
  textClassName?: string;
  textFadeThreshold?: number;
  backdropBlur?: number;
  headerContent?: React.ReactNode;
  customContent?: (progress: number) => React.ReactNode;
  respectReducedMotion?: boolean;
  reducedMotionFallback?: 'fade' | 'none';
  zIndex?: number;
  ariaLabel?: string;
  ariaLive?: 'polite' | 'assertive' | 'off';
  onLoadingStart?: () => void;
  onComplete?: () => void;
  onLoadingComplete?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const COUNTER_POS_CLASS: Record<PreloaderCounterPosition, string> = {
  center: 'items-center justify-center text-center',
  'bottom-right': 'items-end justify-end p-6 sm:p-10 text-right',
  'top-right': 'items-start justify-end p-6 sm:p-10 text-right',
  'bottom-left': 'items-end justify-start p-6 sm:p-10 text-left',
  'top-left': 'items-start justify-start p-6 sm:p-10 text-left',
};

/**
 * Multi-variant architectural Preloader cover supporting staggered stairs columns,
 * percentage counter, iris circle, sliding panel, and split curtain transitions.
 */
export default function Preloader({
  loading,
  variant = 'stairs',
  position = 'fixed',
  duration = 1200,
  loadingText = 'Solving hard engineering problems',
  theme = 'dark',
  bgColor,
  textColor,
  exitDuration = 540,
  exitEase = 'cubic-bezier(0.76, 0, 0.24, 1)',
  holdDuration = 160,
  grain = 0,
  stairCount = 10,
  stairsRevealFrom = 'left',
  stairsRevealDirection = 'up',
  slideDirection = 'up',
  counterPosition = 'center',
  showPercentageSign = true,
  showProgressBar = true,
  progressBarPosition = 'bottom',
  percentageTextClassName = '',
  textClassName = '',
  textFadeThreshold = 99,
  backdropBlur = 0,
  headerContent,
  customContent,
  respectReducedMotion = true,
  reducedMotionFallback = 'fade',
  zIndex = 60,
  ariaLabel = 'Loading content',
  ariaLive = 'polite',
  onLoadingStart,
  onComplete,
  onLoadingComplete,
  className = '',
  children,
}: PreloaderProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const useReduced = respectReducedMotion && prefersReduced;

  const [mountedCover, setMountedCover] = useState(loading);
  const [prevLoading, setPrevLoading] = useState(loading);
  const [exiting, setExiting] = useState(false);
  const [progress, setProgress] = useState(loading ? 0 : 100);
  const startReportedRef = useRef(false);

  if (prevLoading !== loading) {
    setPrevLoading(loading);
    if (loading) {
      setMountedCover(true);
      setExiting(false);
      setProgress(0);
    } else if (mountedCover) {
      setProgress(100);
    }
  }

  const resolvedBg =
    bgColor || (theme === 'light' ? '#F8FAFC' : '#050814');
  const isLightSurface = bgColor ? isLightHexColor(bgColor) : theme === 'light';
  const resolvedText =
    textColor || (isLightSurface ? '#0F172A' : '#FFFFFF');

  const words = useMemo(
    () => (loadingText ? loadingText.trim().split(/\s+/).filter(Boolean) : []),
    [loadingText]
  );

  useEffect(() => {
    if (loading) {
      if (!startReportedRef.current) {
        startReportedRef.current = true;
        onLoadingStart?.();
      }
      const start = performance.now();
      let rafId = 0;

      const tick = (now: number) => {
        const elapsed = now - start;
        const ratio = Math.min(1, elapsed / Math.max(120, duration));
        const nextVal = ratio < 1 ? Math.round(ratio * 90) : 99;
        setProgress((prev) => Math.max(prev, nextVal));
        if (ratio < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(rafId);
    }

    if (!mountedCover) return;

    if (useReduced && reducedMotionFallback === 'none') {
      const id = window.requestAnimationFrame(() => {
        setMountedCover(false);
        startReportedRef.current = false;
        onComplete?.();
        onLoadingComplete?.();
      });
      return () => window.cancelAnimationFrame(id);
    }

    const holdMs = variant === 'percentage' ? Math.max(holdDuration, 260) : holdDuration;
    const tHold = window.setTimeout(() => {
      setExiting(true);
    }, holdMs);

    const totalExitMs =
      holdMs +
      (useReduced ? 200 : exitDuration + (variant === 'stairs' ? stairCount * 24 : 0));

    const tDone = window.setTimeout(() => {
      setMountedCover(false);
      setExiting(false);
      startReportedRef.current = false;
      onComplete?.();
      onLoadingComplete?.();
    }, totalExitMs);

    return () => {
      window.clearTimeout(tHold);
      window.clearTimeout(tDone);
    };
  }, [
    loading,
    mountedCover,
    duration,
    holdDuration,
    exitDuration,
    variant,
    stairCount,
    useReduced,
    reducedMotionFallback,
    onLoadingStart,
    onComplete,
    onLoadingComplete,
  ]);

  const stairIndices = useMemo(
    () => Array.from({ length: Math.max(2, stairCount) }, (_, i) => i),
    [stairCount]
  );

  const getStairDelay = (idx: number) => {
    const n = stairIndices.length;
    if (stairsRevealFrom === 'right') return (n - 1 - idx) * 24;
    if (stairsRevealFrom === 'center') {
      const center = (n - 1) / 2;
      return Math.round(Math.abs(idx - center) * 32);
    }
    return idx * 24;
  };

  const getSlideTransform = () => {
    if (!exiting) return 'translate3d(0,0,0)';
    if (slideDirection === 'left') return 'translate3d(-100%,0,0)';
    if (slideDirection === 'right') return 'translate3d(100%,0,0)';
    if (slideDirection === 'down') return 'translate3d(0,100%,0)';
    return 'translate3d(0,-100%,0)';
  };

  const showWords = progress < textFadeThreshold && !exiting;

  const wordSequence =
    words.length > 0 && showWords ? (
      <p
        className={`text-sm sm:text-base flex flex-wrap justify-center gap-x-1.5 ${
          isLightSurface ? 'text-slate-600' : 'text-slate-300'
        } ${textClassName}`.trim()}
      >
        {words.map((word, wIdx) => (
          <span
            key={`${word}-${wIdx}`}
            style={{
              opacity: progress >= wIdx * 10 ? 1 : 0.2,
              filter:
                useReduced || progress >= wIdx * 10 ? 'blur(0px)' : 'blur(4px)',
              transition: 'opacity 320ms ease, filter 360ms ease',
            }}
          >
            {word}
          </span>
        ))}
      </p>
    ) : null;

  return (
    <div className={className}>
      {mountedCover && (
        <div
          role="status"
          aria-label={ariaLabel}
          aria-live={ariaLive}
          style={{
            zIndex,
            position: position === 'fixed' ? 'fixed' : 'absolute',
            inset: 0,
            color: resolvedText,
            pointerEvents: exiting ? 'none' : 'auto',
          }}
          className="overflow-hidden select-none"
        >
          {/* Background & Reveal Geometry */}
          {variant === 'stairs' && !useReduced ? (
            <div aria-hidden="true" className="absolute inset-0 flex">
              {stairIndices.map((idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: resolvedBg,
                    transform: exiting
                      ? stairsRevealDirection === 'down'
                        ? 'translateY(100%)'
                        : 'translateY(-100%)'
                      : 'translateY(0%)',
                    transition: `transform ${exitDuration}ms ${exitEase} ${getStairDelay(idx)}ms`,
                  }}
                  className="flex-1 h-full"
                />
              ))}
            </div>
          ) : variant === 'curtain' && !useReduced ? (
            <div aria-hidden="true" className="absolute inset-0 flex">
              <div
                style={{
                  backgroundColor: resolvedBg,
                  transform: exiting ? 'translateX(-100%)' : 'translateX(0%)',
                  transition: `transform ${exitDuration}ms ${exitEase}`,
                }}
                className="w-1/2 h-full"
              />
              <div
                style={{
                  backgroundColor: resolvedBg,
                  transform: exiting ? 'translateX(100%)' : 'translateX(0%)',
                  transition: `transform ${exitDuration}ms ${exitEase}`,
                }}
                className="w-1/2 h-full"
              />
            </div>
          ) : variant === 'circle' && !useReduced ? (
            <div
              aria-hidden="true"
              style={{
                backgroundColor: resolvedBg,
                clipPath: exiting ? 'circle(0% at 50% 50%)' : 'circle(150% at 50% 50%)',
                transition: `clip-path ${exitDuration}ms ${exitEase}`,
              }}
              className="absolute inset-0"
            />
          ) : (
            <div
              aria-hidden="true"
              style={{
                backgroundColor: resolvedBg,
                backdropFilter: backdropBlur ? `blur(${backdropBlur}px)` : undefined,
                opacity: exiting ? 0 : 1,
                transform: useReduced ? undefined : getSlideTransform(),
                transition: useReduced
                  ? 'opacity 200ms ease'
                  : `transform ${exitDuration}ms ${exitEase}, opacity ${Math.round(
                      exitDuration * 0.75
                    )}ms ease`,
              }}
              className="absolute inset-0"
            />
          )}

          {grain > 0 && (
            <div
              aria-hidden="true"
              style={{
                opacity: Math.min(0.32, grain * 0.28),
                backgroundImage: `radial-gradient(${isLightSurface ? '#0f172a28' : '#ffffff26'} 1px, transparent 1px)`,
                backgroundSize: '3px 3px',
              }}
              className="pointer-events-none absolute inset-0"
            />
          )}

          {backdropBlur > 0 && (
            <div
              aria-hidden="true"
              style={{ backdropFilter: `blur(${backdropBlur}px)` }}
              className="pointer-events-none absolute inset-0"
            />
          )}

          {/* Optional Progress Bar */}
          {showProgressBar && !exiting && (
            <div
              aria-hidden="true"
              className={`absolute left-0 right-0 h-[2px] ${
                isLightSurface ? 'bg-slate-900/10' : 'bg-white/10'
              } ${progressBarPosition === 'top' ? 'top-0' : 'bottom-0'}`}
            >
              <div
                style={{
                  width: `${progress}%`,
                  backgroundColor: isLightSurface ? '#2563EB' : '#60A5FA',
                  transition: 'width 140ms linear',
                }}
                className="h-full"
              />
            </div>
          )}

          {/* Foreground Content / Counter / Blurred Word Sequence */}
          <div
            style={{
              opacity: exiting ? 0 : 1,
              transition: 'opacity 220ms ease',
            }}
            className={`relative z-10 w-full h-full flex flex-col ${COUNTER_POS_CLASS[counterPosition]}`}
          >
            {customContent ? (
              customContent(progress)
            ) : (
              <>
                {counterPosition !== 'center' && (headerContent || wordSequence) && (
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
                    {headerContent}
                    {wordSequence}
                  </div>
                )}

                <div
                  className={
                    counterPosition === 'center'
                      ? 'flex flex-col items-center justify-center gap-4 px-6 text-center'
                      : 'relative z-10'
                  }
                >
                  {counterPosition === 'center' && headerContent}

                  {variant === 'circle' ? (
                    <div className="relative inline-flex items-center justify-center">
                      <svg
                        aria-hidden="true"
                        width="112"
                        height="112"
                        viewBox="0 0 112 112"
                        className="w-24 h-24 sm:w-28 sm:h-28 -rotate-90"
                      >
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          fill="none"
                          stroke={isLightSurface ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.14)'}
                          strokeWidth="3"
                        />
                        <circle
                          cx="56"
                          cy="56"
                          r="48"
                          fill="none"
                          stroke={isLightSurface ? '#2563EB' : '#60A5FA'}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={301.59}
                          strokeDashoffset={301.59 * (1 - progress / 100)}
                          style={{ transition: 'stroke-dashoffset 120ms linear' }}
                        />
                      </svg>
                      <span
                        className={`absolute font-display text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${percentageTextClassName}`.trim()}
                      >
                        {progress}
                        {showPercentageSign ? '%' : ''}
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`font-display text-4xl sm:text-6xl font-semibold tracking-tight tabular-nums ${percentageTextClassName}`.trim()}
                    >
                      {progress}
                      {showPercentageSign ? '%' : ''}
                    </div>
                  )}

                  {counterPosition === 'center' && wordSequence}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {children}
    </div>
  );
}
