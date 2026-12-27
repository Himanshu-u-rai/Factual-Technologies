'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface ConcaveCarouselItem {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

export interface ConcaveCarouselProps {
  items: ConcaveCarouselItem[];
  startIndex?: number;
  aspect?: number;
  size?: number;
  curvature?: number;
  distance?: number;
  draggable?: boolean;
  wheel?: boolean;
  captions?: boolean;
  controls?: boolean;
  backgroundColor?: string;
  paused?: boolean;
  ariaLabel?: string;
  onIndexChange?: (index: number) => void;
  onSelect?: (item: ConcaveCarouselItem, index: number) => void;
  className?: string;
}

function wrapOffset(rawOffset: number, count: number): number {
  if (count <= 0) return 0;
  let o = rawOffset;
  while (o > count / 2) o -= count;
  while (o < -count / 2) o += count;
  return o;
}

/**
 * 3D Concave curved gallery wall where panels wrap inward around the viewer with
 * pointer drag inertia, wheel navigation, keyboard control, and reduced-motion safety.
 */
export default function ConcaveCarousel({
  items,
  startIndex = 0,
  aspect = 1.35,
  size = 0.72,
  curvature = 0.72,
  distance = 2.4,
  draggable = true,
  wheel = false,
  captions = true,
  controls = true,
  backgroundColor = 'transparent',
  paused = false,
  ariaLabel = 'Concave gallery carousel — use left and right arrows or drag to browse',
  onIndexChange,
  onSelect,
  className = '',
}: ConcaveCarouselProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const count = items.length;
  const [activeIndex, setActiveIndex] = useState(
    count > 0 ? ((startIndex % count) + count) % count : 0
  );
  const [prevStartIndex, setPrevStartIndex] = useState(startIndex);
  const [dragShift, setDragShift] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const dragStartRef = useRef<{ x: number; moved: boolean } | null>(null);
  const wheelLockRef = useRef(0);

  if (prevStartIndex !== startIndex && count > 0) {
    setPrevStartIndex(startIndex);
    setActiveIndex(((startIndex % count) + count) % count);
  }

  const isPaused = paused || userPaused;

  const setIndex = useCallback(
    (next: number) => {
      if (count === 0) return;
      const norm = ((next % count) + count) % count;
      setActiveIndex(norm);
      onIndexChange?.(norm);
    },
    [count, onIndexChange]
  );

  useEffect(() => {
    if (isPaused || prefersReduced || count <= 1) return;
    const timer = window.setTimeout(() => {
      setIndex(activeIndex + 1);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [isPaused, prefersReduced, count, activeIndex, setIndex]);

  if (count === 0) return null;

  const currentItem = items[((activeIndex % count) + count) % count];
  const clampCurvature = Math.max(0, Math.min(1, curvature));
  const stagePerspective = Math.round(900 + distance * 140);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setIndex(activeIndex - 1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setIndex(activeIndex + 1);
        } else if (e.key === ' ') {
          e.preventDefault();
          setUserPaused((p) => !p);
        } else if (e.key === 'Enter' && currentItem) {
          onSelect?.(currentItem, activeIndex);
        }
      }}
      onWheel={(e) => {
        if (!wheel || count <= 1) return;
        const now = Date.now();
        if (now - wheelLockRef.current < 320) return;
        if (Math.abs(e.deltaY) > 12 || Math.abs(e.deltaX) > 12) {
          wheelLockRef.current = now;
          const dir = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
          setIndex(activeIndex + (dir > 0 ? 1 : -1));
        }
      }}
      style={{ backgroundColor }}
      className={`relative select-none outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-2xl ${className}`.trim()}
    >
      {/* 3D Concave Cylindrical Arc Stage */}
      <div
        onPointerDown={(e) => {
          if (!draggable || count <= 1) return;
          dragStartRef.current = { x: e.clientX, moved: false };
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragStartRef.current || !draggable) return;
          const dx = e.clientX - dragStartRef.current.x;
          if (Math.abs(dx) > 6) dragStartRef.current.moved = true;
          setDragShift(Math.max(-1.4, Math.min(1.4, dx / 220)));
        }}
        onPointerUp={() => {
          if (!dragStartRef.current) return;
          const moved = dragStartRef.current.moved;
          dragStartRef.current = null;
          setDragging(false);
          if (moved && Math.abs(dragShift) > 0.2) {
            setIndex(activeIndex + (dragShift < 0 ? 1 : -1));
          }
          setDragShift(0);
        }}
        onPointerCancel={() => {
          dragStartRef.current = null;
          setDragging(false);
          setDragShift(0);
        }}
        style={{ perspective: `${stagePerspective}px` }}
        className={`relative w-full h-[290px] sm:h-[380px] lg:h-[430px] overflow-hidden flex items-center justify-center ${
          draggable && count > 1 ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {items.map((item, idx) => {
            const rawDiff = wrapOffset(idx - activeIndex, count) + dragShift;
            const absDiff = Math.abs(rawDiff);
            if (absDiff > 2.6) return null;

            const isCentered = Math.abs(idx - activeIndex) === 0;
            // Concave bowl geometry: side cards step forward (+Z) and angle inward toward center.
            const translateX = rawDiff * (56 * (1 - clampCurvature * 0.14));
            const translateZ = Math.pow(absDiff, 1.35) * 62 * clampCurvature;
            const rotateY = rawDiff * (-21 * clampCurvature);
            const scale = Math.max(0.76, (size > 0 ? Math.min(1, size + 0.28) : 1) - absDiff * 0.08);
            const opacity = Math.max(0.28, 1 - absDiff * 0.34);
            const zIndex = Math.round(30 - absDiff * 10);

            const panelContent = (
              <div
                style={{ aspectRatio: String(aspect) }}
                className="relative w-full h-full overflow-hidden rounded-[20px] border border-white/15 bg-slate-900 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 768px) 84vw, 560px"
                  className="object-cover pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-slate-950/15"
                />
              </div>
            );

            return (
              <div
                key={`${item.src}-${idx}`}
                onClick={() => {
                  if (dragStartRef.current?.moved) return;
                  if (isCentered) {
                    onSelect?.(item, idx);
                  } else {
                    setIndex(idx);
                  }
                }}
                style={{
                  zIndex,
                  opacity,
                  transform: prefersReduced
                    ? `translateX(${rawDiff * 102}%) scale(${scale})`
                    : `translateX(${translateX}%) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  transition:
                    dragging || prefersReduced
                      ? 'none'
                      : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1), opacity 400ms ease',
                }}
                className="absolute w-[74vw] sm:w-[430px] lg:w-[510px] max-w-[82%] cursor-pointer will-change-transform"
              >
                {isCentered && item.href && !onSelect ? (
                  <Link href={item.href} className="block w-full h-full">
                    {panelContent}
                  </Link>
                ) : (
                  panelContent
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Centered Captions & Interactive Controls */}
      {(captions || controls) && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
          {captions && currentItem && (
            <div className="min-w-0 space-y-0.5">
              {currentItem.title && (
                <p className="font-display text-base sm:text-lg font-medium text-white truncate">
                  {currentItem.title}
                </p>
              )}
              {currentItem.subtitle && (
                <p className="text-xs sm:text-sm text-slate-300 truncate">
                  {currentItem.subtitle}
                </p>
              )}
            </div>
          )}

          {controls && count > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIndex(activeIndex - 1)}
                aria-label="Previous panel"
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-mono text-slate-300 tabular-nums">
                {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setIndex(activeIndex + 1)}
                aria-label="Next panel"
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
