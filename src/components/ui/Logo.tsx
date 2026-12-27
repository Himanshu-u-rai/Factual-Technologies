'use client';

import React from 'react';
import Image from 'next/image';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function Logo({
  variant = 'light',
  size = 'md',
  showText = true,
  className = '',
}: LogoProps) {
  // Dimensions for the mark
  const dimensions = {
    sm: { width: 28, height: 36, logoH: 'h-7', text: 'text-[17px]' },
    md: { width: 35, height: 45, logoH: 'h-8 sm:h-9', text: 'text-[17px] sm:text-xl' },
    lg: { width: 42, height: 54, logoH: 'h-10', text: 'text-xl sm:text-[22px]' },
  }[size];

  const isDark = variant === 'dark';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      {/* 3D Isometric "F" Mark */}
      <div className={`relative flex items-center justify-center shrink-0 ${dimensions.logoH}`}>
        <Image
          src={isDark ? '/logo-dark.png' : '/logo.png'}
          alt="Factual Technologies Logo"
          width={dimensions.width}
          height={dimensions.height}
          priority
          className="object-contain h-full w-auto"
        />
      </div>

      {/* Wordmark */}
      {showText && (
        <div className="flex items-baseline tracking-tight whitespace-nowrap leading-tight">
          <span
            className={`font-semibold transition-colors ${
              isDark ? 'text-white' : 'text-slate-900 group-hover:text-black'
            } ${dimensions.text}`}
          >
            Factual
          </span>
          <span
            className={`font-normal ml-1.5 transition-colors ${
              isDark ? 'text-slate-400' : 'text-slate-500'
            } ${dimensions.text}`}
          >
            Technologies
          </span>
        </div>
      )}
    </div>
  );
}

export default Logo;
