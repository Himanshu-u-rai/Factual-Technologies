'use client';

import type React from 'react';

export interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  spotlightColor?: string;
  spotlightOpacity?: number;
  spotlightSize?: number;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Crisp bordered container surface supporting light and dark tones.
 * Legacy spotlight props are accepted for caller compatibility without rendering glow layers.
 */
export default function SpotlightCard({
  children,
  spotlightColor,
  spotlightOpacity,
  spotlightSize,
  tone = 'light',
  className = '',
  style,
  ...props
}: SpotlightCardProps) {
  void spotlightColor;
  void spotlightOpacity;
  void spotlightSize;

  const surfaceClass =
    tone === 'dark'
      ? 'bg-slate-950 border-slate-800/90 text-white'
      : 'bg-white border-slate-200/90 text-slate-950 shadow-[0_18px_46px_-26px_rgba(15,23,42,0.16)]';

  return (
    <div
      style={style}
      className={`group/spot relative overflow-hidden rounded-2xl sm:rounded-[24px] border transition-colors duration-200 ${surfaceClass} ${className}`.trim()}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
}
