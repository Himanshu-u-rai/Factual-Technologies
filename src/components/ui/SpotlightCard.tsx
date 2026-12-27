'use client';

import React, { useCallback, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  spotlightColor?: string;
  spotlightOpacity?: number;
  spotlightSize?: number;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * ReactBits-inspired SpotlightCard: crisp bordered container with a GPU-composited
 * radial spotlight and 1px perimeter highlight that tracks the pointer without re-renders.
 */
export default function SpotlightCard({
  children,
  spotlightColor = 'rgba(37, 99, 235, 0.14)',
  spotlightOpacity = 1,
  spotlightSize = 280,
  tone = 'light',
  className = '',
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = Boolean(useReducedMotion());

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (prefersReduced || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      cardRef.current.style.setProperty('--sp-x', `${x}px`);
      cardRef.current.style.setProperty('--sp-y', `${y}px`);
      cardRef.current.style.setProperty('--sp-op', String(spotlightOpacity));
    },
    [onPointerMove, prefersReduced, spotlightOpacity]
  );

  const handlePointerLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      if (cardRef.current) {
        cardRef.current.style.setProperty('--sp-op', '0');
      }
    },
    [onPointerLeave]
  );

  const surfaceClass =
    tone === 'dark'
      ? 'bg-slate-950 border-slate-800/90 text-white'
      : 'bg-white border-slate-200/90 text-slate-950 shadow-[0_18px_46px_-26px_rgba(15,23,42,0.16)]';

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--sp-x': '50%',
          '--sp-y': '50%',
          '--sp-op': 0,
          '--sp-size': `${spotlightSize}px`,
          '--sp-color': spotlightColor,
          ...style,
        } as React.CSSProperties
      }
      className={`group/spot relative overflow-hidden rounded-2xl sm:rounded-[24px] border transition-colors duration-200 ${surfaceClass} ${className}`.trim()}
      {...props}
    >
      {/* Pointer-following interior spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: 'var(--sp-op)',
          background:
            'radial-gradient(var(--sp-size) circle at var(--sp-x) var(--sp-y), var(--sp-color), transparent 72%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
