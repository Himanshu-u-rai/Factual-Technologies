'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from 'framer-motion';
import Preloader from '@/components/ui/Preloader';
import { Logo } from '@/components/ui/Logo';
import { DEFAULT_PRELOADER, isLightHexColor } from '@/lib/site-defaults';
import { useSiteContent } from '@/lib/site-store';

const SESSION_PRELOAD_KEY = 'ft_preloader_seen';

/**
 * Configurable sitewide Preloader driven by CMS `content.preloader` settings.
 * Honors once-per-session behavior, reduced-motion preferences, and admin route bypass.
 */
export default function SitePreloader() {
  const pathname = usePathname();
  const prefersReduced = Boolean(useReducedMotion());
  const { content } = useSiteContent();
  const cfg = content.preloader ?? DEFAULT_PRELOADER;
  const isAdmin = pathname?.startsWith('/admin');

  const [loading, setLoading] = useState(false);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      isAdmin ||
      !cfg.enabled ||
      hasPlayedRef.current
    ) {
      return;
    }
    if (cfg.respectReducedMotion && cfg.reducedMotionFallback === 'none' && prefersReduced) {
      return;
    }

    if (cfg.oncePerSession) {
      try {
        if (window.sessionStorage.getItem(SESSION_PRELOAD_KEY) === '1') {
          return;
        }
      } catch {
        return;
      }
    }

    let doneTimer: number | null = null;
    const startId = window.requestAnimationFrame(() => {
      hasPlayedRef.current = true;
      // Write session flag only once the animation actually starts so React Strict Mode remounts do not suppress it.
      if (cfg.oncePerSession) {
        try {
          window.sessionStorage.setItem(SESSION_PRELOAD_KEY, '1');
        } catch {
          // Ignore storage errors in restricted contexts
        }
      }
      setLoading(true);
      doneTimer = window.setTimeout(() => {
        setLoading(false);
      }, cfg.duration + 40);
    });

    return () => {
      window.cancelAnimationFrame(startId);
      if (doneTimer !== null) {
        window.clearTimeout(doneTimer);
      }
    };
  }, [
    isAdmin,
    prefersReduced,
    cfg.enabled,
    cfg.oncePerSession,
    cfg.duration,
    cfg.respectReducedMotion,
    cfg.reducedMotionFallback,
  ]);

  if (isAdmin || !cfg.enabled) return null;

  const isLightSurface = cfg.bgColor
    ? isLightHexColor(cfg.bgColor)
    : cfg.theme === 'light';

  return (
    <Preloader
      loading={loading}
      variant={cfg.variant}
      position="fixed"
      theme={cfg.theme}
      bgColor={cfg.bgColor}
      textColor={cfg.textColor}
      duration={cfg.duration}
      holdDuration={cfg.holdDuration}
      exitDuration={cfg.exitDuration}
      loadingText={cfg.loadingText}
      stairCount={cfg.stairCount}
      stairsRevealFrom={cfg.stairsRevealFrom}
      stairsRevealDirection={cfg.stairsRevealDirection}
      slideDirection={cfg.slideDirection}
      counterPosition={cfg.counterPosition}
      showPercentageSign={cfg.showPercentageSign}
      showProgressBar={cfg.showProgressBar}
      progressBarPosition={cfg.progressBarPosition}
      textFadeThreshold={cfg.textFadeThreshold}
      grain={cfg.grain}
      backdropBlur={cfg.backdropBlur}
      respectReducedMotion={cfg.respectReducedMotion}
      reducedMotionFallback={cfg.reducedMotionFallback}
      zIndex={70}
      ariaLabel="Preparing Factual Technologies workspace"
      headerContent={
        cfg.showLogo ? (
          <Logo variant={isLightSurface ? 'light' : 'dark'} size="lg" />
        ) : undefined
      }
    />
  );
}
