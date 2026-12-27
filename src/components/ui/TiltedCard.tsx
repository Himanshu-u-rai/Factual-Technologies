'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { hexToRgba, type TiltedCardAxis } from '@/lib/site-defaults';

export type { TiltedCardAxis };

function toCssSize(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

function resolveGlareColor(glareColor: string, alpha: number): string {
  const trimmed = glareColor.trim();
  if (trimmed.startsWith('#')) {
    return hexToRgba(trimmed, alpha);
  }
  return trimmed || `rgba(255, 255, 255, ${alpha})`;
}

export interface TiltedCardLayerProps {
  depth?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * 3D parallax layer inside a TiltedCard face. Scales its translateZ offset by the
 * parent TiltedCard's `--tc-parallax` CSS variable and defaults safely during SSR.
 */
export function TiltedCardLayer({
  depth = 30,
  className = '',
  style,
  children,
}: TiltedCardLayerProps) {
  return (
    <div
      className={className}
      style={{
        transformStyle: 'preserve-3d',
        transform: `translateZ(calc(${depth}px * var(--tc-parallax, 1)))`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export interface TiltedCardProps {
  imageSrc?: string;
  altText?: string;
  captionText?: string;
  showTooltip?: boolean;
  overlayContent?: React.ReactNode;
  displayOverlayContent?: boolean;
  overlayDepth?: number;
  backContent?: React.ReactNode;
  flipOnClick?: boolean;
  flipped?: boolean;
  onFlip?: (flipped: boolean) => void;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  containerWidth?: number | string;
  containerHeight?: number | string;
  imageWidth?: number | string;
  imageHeight?: number | string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
  perspective?: number | string;
  radius?: number | string;
  smoothness?: number;
  glare?: number;
  glareColor?: string;
  shadow?: number;
  parallax?: number;
  axis?: TiltedCardAxis;
  reverse?: boolean;
  trackWindow?: boolean;
  floating?: boolean;
  intro?: boolean;
  introDelay?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/**
 * Interactive 3D perspective card with spring-damped rAF tilt, parallax layers,
 * radial glare, cursor-following tooltip, and smooth click-to-flip back face.
 */
export default function TiltedCard({
  imageSrc,
  altText = 'Tilted card preview',
  captionText,
  showTooltip = true,
  overlayContent,
  displayOverlayContent = false,
  overlayDepth = 30,
  backContent,
  flipOnClick = true,
  flipped,
  onFlip,
  onClick,
  containerWidth = '100%',
  containerHeight = 'auto',
  imageWidth = '100%',
  imageHeight = 'auto',
  rotateAmplitude = 12,
  scaleOnHover = 1.05,
  perspective = 800,
  radius = 24,
  smoothness = 0.6,
  glare = 0.5,
  glareColor = '#ffffff',
  shadow = 0.5,
  parallax = 1,
  axis = 'both',
  reverse = false,
  trackWindow = false,
  floating = false,
  intro = true,
  introDelay = 0,
  className = '',
  style,
  children,
}: TiltedCardProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frontFaceRef = useRef<HTMLDivElement | null>(null);
  const backFaceRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const prefersReduced = Boolean(useReducedMotion());
  const [internalFlipped, setInternalFlipped] = useState(false);
  const isControlled = typeof flipped === 'boolean';
  const isFlipped = Boolean(backContent) && (isControlled ? Boolean(flipped) : internalFlipped);

  const animRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetScale: 1,
    currentRx: 0,
    currentRy: 0,
    currentScale: 1,
    targetGlareX: 50,
    targetGlareY: 50,
    targetGlareOp: 0,
    currentGlareX: 50,
    currentGlareY: 50,
    currentGlareOp: 0,
    hovering: false,
    hoverProgress: 0,
    tooltipX: 0,
    tooltipY: 0,
    targetTooltipX: 0,
    targetTooltipY: 0,
    tooltipVelX: 0,
    tooltipOp: 0,
    rafId: null as number | null,
    lastTime: 0,
  });

  const kickRafRef = useRef<() => void>(() => {});

  useEffect(() => {
    const state = animRef.current;
    const isTouchDevice =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: none)').matches;

    const motionDisabled = prefersReduced || isTouchDevice;

    const applyRestingStyles = () => {
      if (stageRef.current) {
        stageRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        stageRef.current.style.setProperty('--tc-glare-op', '0');
      }
      if (tooltipRef.current) {
        tooltipRef.current.style.opacity = '0';
      }
      const restShadow =
        shadow > 0
          ? `0px 14px ${Math.round(28 + 18 * shadow)}px -12px rgba(2, 6, 23, ${(0.16 * shadow).toFixed(3)})`
          : 'none';
      if (frontFaceRef.current) frontFaceRef.current.style.boxShadow = restShadow;
      if (backFaceRef.current) backFaceRef.current.style.boxShadow = restShadow;
    };

    if (motionDisabled) {
      if (state.rafId !== null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      state.hovering = false;
      state.targetRx = 0;
      state.targetRy = 0;
      state.targetScale = 1;
      state.currentRx = 0;
      state.currentRy = 0;
      state.currentScale = 1;
      state.targetGlareOp = 0;
      state.currentGlareOp = 0;
      applyRestingStyles();
      return;
    }

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
      state.lastTime = now;

      const clampedSmooth = Math.min(1, Math.max(0.05, smoothness));
      const rate = 6 + (1 - clampedSmooth) * 14;
      const lerp = 1 - Math.exp(-rate * dt);

      let goalRx = state.targetRx;
      let goalRy = state.targetRy;

      if (floating && !state.hovering) {
        goalRx = axis === 'horizontal' ? 0 : Math.cos(now * 0.0013) * 1.8;
        goalRy = axis === 'vertical' ? 0 : Math.sin(now * 0.0016) * 2.4;
      }

      state.currentRx += (goalRx - state.currentRx) * lerp;
      state.currentRy += (goalRy - state.currentRy) * lerp;
      state.currentScale += (state.targetScale - state.currentScale) * lerp;
      state.currentGlareX += (state.targetGlareX - state.currentGlareX) * lerp;
      state.currentGlareY += (state.targetGlareY - state.currentGlareY) * lerp;
      state.currentGlareOp += (state.targetGlareOp - state.currentGlareOp) * lerp;
      state.hoverProgress += ((state.hovering ? 1 : 0) - state.hoverProgress) * lerp;

      if (stageRef.current) {
        stageRef.current.style.transform = `rotateX(${state.currentRx.toFixed(3)}deg) rotateY(${state.currentRy.toFixed(3)}deg) scale3d(${state.currentScale.toFixed(4)}, ${state.currentScale.toFixed(4)}, 1)`;
        stageRef.current.style.setProperty('--tc-glare-x', `${state.currentGlareX.toFixed(2)}%`);
        stageRef.current.style.setProperty('--tc-glare-y', `${state.currentGlareY.toFixed(2)}%`);
        stageRef.current.style.setProperty('--tc-glare-op', state.currentGlareOp.toFixed(3));
      }

      const shadowCss =
        shadow > 0
          ? `${(-state.currentRy * 1.25).toFixed(1)}px ${(14 + state.currentRx * 1.25 + state.hoverProgress * 10).toFixed(1)}px ${Math.round(28 + 18 * shadow + state.hoverProgress * 12)}px -12px rgba(2, 6, 23, ${(0.16 * shadow + state.hoverProgress * 0.22 * shadow).toFixed(3)})`
          : 'none';
      if (frontFaceRef.current) frontFaceRef.current.style.boxShadow = shadowCss;
      if (backFaceRef.current) backFaceRef.current.style.boxShadow = shadowCss;

      if (tooltipRef.current) {
        const prevX = state.tooltipX;
        const tooltipLerp = Math.min(1, lerp * 1.35);
        state.tooltipX += (state.targetTooltipX - state.tooltipX) * tooltipLerp;
        state.tooltipY += (state.targetTooltipY - state.tooltipY) * tooltipLerp;
        const dx = state.tooltipX - prevX;
        state.tooltipVelX = state.tooltipVelX * 0.76 + dx * 0.65;
        const swing = Math.max(-18, Math.min(18, state.tooltipVelX));
        state.tooltipOp += ((state.hovering ? 1 : 0) - state.tooltipOp) * Math.min(1, lerp * 1.4);
        tooltipRef.current.style.opacity = state.tooltipOp.toFixed(3);
        tooltipRef.current.style.transform = `translate3d(${state.tooltipX.toFixed(1)}px, ${state.tooltipY.toFixed(1)}px, 48px) rotate(${swing.toFixed(2)}deg)`;
      }

      const settled =
        !state.hovering &&
        !floating &&
        !trackWindow &&
        Math.abs(goalRx - state.currentRx) < 0.01 &&
        Math.abs(goalRy - state.currentRy) < 0.01 &&
        Math.abs(state.targetScale - state.currentScale) < 0.0005 &&
        Math.abs(state.targetGlareOp - state.currentGlareOp) < 0.005 &&
        state.tooltipOp < 0.01;

      if (!settled) {
        state.rafId = window.requestAnimationFrame(step);
      } else {
        state.rafId = null;
        state.lastTime = 0;
      }
    };

    const kick = () => {
      if (state.rafId === null) {
        state.lastTime = 0;
        state.rafId = window.requestAnimationFrame(step);
      }
    };

    kickRafRef.current = kick;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const halfW = Math.max(1, window.innerWidth / 2);
      const halfH = Math.max(1, window.innerHeight / 2);
      const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / halfW));
      const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / halfH));
      const dir = reverse ? -1 : 1;

      state.targetRx = axis === 'horizontal' ? 0 : dir * (-ny * rotateAmplitude);
      state.targetRy = axis === 'vertical' ? 0 : dir * (nx * rotateAmplitude);
      state.targetGlareX = 50 + nx * 45;
      state.targetGlareY = 50 + ny * 45;
      state.targetGlareOp = Math.max(0, Math.min(1, glare)) * 0.65;
      kick();
    };

    let introTimer: ReturnType<typeof setTimeout> | null = null;
    if (intro) {
      introTimer = setTimeout(() => {
        if (!state.hovering) {
          state.currentScale = 0.985;
          state.currentRx = axis === 'horizontal' ? 0 : 2;
          state.currentRy = axis === 'vertical' ? 0 : -2;
          kick();
        }
      }, Math.max(0, introDelay));
    }

    if (floating) {
      kick();
    } else {
      applyRestingStyles();
    }

    if (trackWindow) {
      window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    }

    return () => {
      if (introTimer) clearTimeout(introTimer);
      if (state.rafId !== null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      if (trackWindow) {
        window.removeEventListener('pointermove', handleWindowPointerMove);
      }
    };
  }, [
    axis,
    floating,
    glare,
    intro,
    introDelay,
    prefersReduced,
    reverse,
    rotateAmplitude,
    shadow,
    smoothness,
    trackWindow,
  ]);

  const updatePointerTarget = useCallback(
    (clientX: number, clientY: number, entering = false) => {
      const container = containerRef.current;
      if (!container || prefersReduced) return;
      if (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(hover: none)').matches
      ) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const relX = clientX - rect.left;
      const relY = clientY - rect.top;
      const nx = Math.max(-1, Math.min(1, (relX / Math.max(1, rect.width) - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (relY / Math.max(1, rect.height) - 0.5) * 2));
      const dir = reverse ? -1 : 1;
      const state = animRef.current;

      state.hovering = true;
      state.targetRx = axis === 'horizontal' ? 0 : dir * (-ny * rotateAmplitude);
      state.targetRy = axis === 'vertical' ? 0 : dir * (nx * rotateAmplitude);
      state.targetScale = scaleOnHover;
      state.targetGlareX = ((nx + 1) / 2) * 100;
      state.targetGlareY = ((ny + 1) / 2) * 100;
      state.targetGlareOp = Math.max(0, Math.min(1, glare)) * 0.85;
      state.targetTooltipX = relX + 14;
      state.targetTooltipY = relY - 36;
      if (entering) {
        state.tooltipX = state.targetTooltipX;
        state.tooltipY = state.targetTooltipY;
      }
      kickRafRef.current();
    },
    [axis, glare, prefersReduced, reverse, rotateAmplitude, scaleOnHover]
  );

  const handlePointerEnter = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      updatePointerTarget(e.clientX, e.clientY, true);
    },
    [updatePointerTarget]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      updatePointerTarget(e.clientX, e.clientY, false);
    },
    [updatePointerTarget]
  );

  const handlePointerLeave = useCallback(() => {
    const state = animRef.current;
    state.hovering = false;
    state.targetRx = 0;
    state.targetRy = 0;
    state.targetScale = 1;
    if (!trackWindow) {
      state.targetGlareOp = 0;
    }
    kickRafRef.current();
  }, [trackWindow]);

  const handleCardClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onClick?.(e);
      if (!backContent || !flipOnClick) return;
      if (e.target instanceof Element && e.target.closest('a, [data-no-flip]')) {
        return;
      }
      const next = !isFlipped;
      if (!isControlled) {
        setInternalFlipped(next);
      }
      onFlip?.(next);
    },
    [backContent, flipOnClick, isControlled, isFlipped, onClick, onFlip]
  );

  const radiusCss = toCssSize(radius);
  const restShadow =
    shadow > 0
      ? `0px 14px ${Math.round(28 + 18 * shadow)}px -12px rgba(2, 6, 23, ${(0.16 * shadow).toFixed(3)})`
      : 'none';
  const glarePeak = resolveGlareColor(glareColor, 0.55);
  const glareMid = resolveGlareColor(glareColor, 0.16);
  const canFlip = Boolean(backContent) && flipOnClick;

  return (
    <div
      ref={containerRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleCardClick}
      className={`relative select-none ${canFlip ? 'cursor-pointer' : ''} ${className}`.trim()}
      style={
        {
          width: toCssSize(containerWidth),
          height: toCssSize(containerHeight),
          perspective: toCssSize(perspective),
          perspectiveOrigin: '50% 50%',
          '--tc-parallax': String(parallax),
          opacity: 1,
          ...style,
        } as React.CSSProperties
      }
    >
      <div
        ref={stageRef}
        className="relative w-full h-full will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
        }}
      >
        <div
          className="relative w-full h-full"
          style={{
            transformStyle: 'preserve-3d',
            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: prefersReduced
              ? undefined
              : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Front face */}
          <div
            ref={frontFaceRef}
            aria-hidden={isFlipped || undefined}
            className={`relative w-full h-full ${isFlipped ? 'pointer-events-none' : ''}`.trim()}
            style={{
              borderRadius: radiusCss,
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              boxShadow: restShadow,
              opacity: 1,
            }}
          >
            {imageSrc && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={imageSrc}
                alt={altText}
                draggable={false}
                className="block object-cover select-none"
                style={{
                  width: toCssSize(imageWidth),
                  height: toCssSize(imageHeight),
                  borderRadius: radiusCss,
                }}
              />
            )}

            {children}

            {displayOverlayContent && overlayContent && (
              <TiltedCardLayer
                depth={overlayDepth}
                className="pointer-events-none absolute inset-0 z-20 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
              >
                {overlayContent}
              </TiltedCardLayer>
            )}

            {glare > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                style={{
                  borderRadius: radiusCss,
                  transform: 'translateZ(1px)',
                  opacity: 'var(--tc-glare-op, 0)',
                  background: `radial-gradient(circle 280px at var(--tc-glare-x, 50%) var(--tc-glare-y, 50%), ${glarePeak} 0%, ${glareMid} 36%, transparent 72%)`,
                  mixBlendMode: 'soft-light',
                }}
              />
            )}
          </div>

          {/* Back face */}
          {backContent && (
            <div
              ref={backFaceRef}
              aria-hidden={!isFlipped || undefined}
              className={`absolute inset-0 w-full h-full overflow-hidden ${
                !isFlipped ? 'pointer-events-none' : ''
              }`.trim()}
              style={{
                borderRadius: radiusCss,
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                boxShadow: restShadow,
                opacity: 1,
              }}
            >
              {backContent}
              {glare > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                  style={{
                    borderRadius: radiusCss,
                    opacity: 'var(--tc-glare-op, 0)',
                    background: `radial-gradient(circle 280px at var(--tc-glare-x, 50%) var(--tc-glare-y, 50%), ${glarePeak} 0%, ${glareMid} 36%, transparent 72%)`,
                    mixBlendMode: 'soft-light',
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Swinging cursor-following tooltip */}
      {showTooltip && captionText && !isFlipped && (
        <div
          ref={tooltipRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-40 whitespace-nowrap rounded-md border border-slate-200/90 bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-900 shadow-md backdrop-blur-xs"
          style={{
            opacity: 0,
            transformOrigin: '0% 100%',
            willChange: 'transform, opacity',
          }}
        >
          {captionText}
        </div>
      )}
    </div>
  );
}
