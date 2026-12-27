'use client';

import React, { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { hexToRgba } from '@/lib/site-defaults';

export interface ModalCardItem {
  id: string;
  imageUrl: string;
  title: string;
  subtitle?: string;
  description: string;
  gradientColor?: string;
  badge?: string;
  href?: string;
  ctaLabel?: string;
}

export type ModalCardsAnimationVariant = 'scale' | 'fade' | 'slide';
export type ModalCardsSpeed = 'slow' | 'normal' | 'fast' | 'none';
export type ModalCardsTheme = 'auto' | 'dark' | 'light';
export type ModalCardsGradientPosition = 'top' | 'bottom';

export interface ModalCardsProps {
  cards: ModalCardItem[];
  animationVariant?: ModalCardsAnimationVariant;
  animationSpeed?: ModalCardsSpeed;
  springStiffness?: number;
  springDamping?: number;
  theme?: ModalCardsTheme;
  radius?: number;
  inset?: number;
  aspectRatio?: string;
  modalMaxWidth?: number;
  imageHeight?: number;
  gradientColor?: string;
  perCardColors?: boolean;
  gradientPosition?: ModalCardsGradientPosition;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  className?: string;
}

const SPEED_SPRING: Record<
  Exclude<ModalCardsSpeed, 'none'>,
  { stiffness: number; damping: number }
> = {
  slow: { stiffness: 190, damping: 28 },
  normal: { stiffness: 280, damping: 34 },
  fast: { stiffness: 380, damping: 36 },
};

/**
 * Inset card grid where each card morphs into a focused lightbox modal with an
 * ambient radial gradient glow derived from the active card's accent color.
 */
export default function ModalCards({
  cards,
  animationVariant = 'scale',
  animationSpeed = 'normal',
  springStiffness,
  springDamping,
  theme = 'dark',
  radius = 18,
  inset = 4,
  aspectRatio = '4 / 3',
  modalMaxWidth = 768,
  imageHeight = 384,
  gradientColor = '#2563eb',
  perCardColors = true,
  gradientPosition = 'top',
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  className = '',
}: ModalCardsProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const scopeId = useId();
  const [activeId, setActiveId] = useState<string | null>(null);

  const activeCard = cards.find((c) => c.id === activeId) ?? null;
  const isDark = theme !== 'light';

  useEffect(() => {
    if (!activeCard) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeOnEscape) {
        setActiveId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeCard, closeOnEscape]);

  if (!cards || cards.length === 0) return null;

  const basePreset =
    animationSpeed === 'none'
      ? { stiffness: 500, damping: 50 }
      : SPEED_SPRING[animationSpeed];
  const transition =
    prefersReduced || animationSpeed === 'none'
      ? { duration: 0 }
      : {
          type: 'spring' as const,
          stiffness: springStiffness ?? basePreset.stiffness,
          damping: springDamping ?? basePreset.damping,
          mass: 0.9,
        };

  const innerRadius = Math.max(8, radius - inset);
  const surfaceClass = isDark
    ? 'bg-[#0B101E] border-white/12 text-white hover:border-white/25'
    : 'bg-white border-slate-200 text-slate-950 hover:border-slate-300 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.18)]';

  const activeGlowHex =
    (perCardColors && activeCard?.gradientColor) || gradientColor;

  return (
    <>
      <div
        className={`flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 lg:gap-7 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`.trim()}
      >
        {cards.map((card) => (
          <motion.div
            key={card.id}
            layoutId={
              animationVariant === 'scale' && !prefersReduced
                ? `mc-card-${scopeId}-${card.id}`
                : undefined
            }
            transition={transition}
            style={{ borderRadius: `${radius}px`, padding: `${inset}px` }}
            className={`group relative w-[82vw] max-w-[340px] md:w-auto md:max-w-none shrink-0 snap-center border transition-colors duration-200 flex flex-col justify-between ${surfaceClass}`}
          >
            <button
              type="button"
              onClick={() => setActiveId(card.id)}
              aria-haspopup="dialog"
              aria-expanded={activeId === card.id}
              aria-label={`Inspect ${card.title}`}
              className="w-full text-left flex flex-col flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814]"
              style={{ borderRadius: `${innerRadius}px` }}
            >
              <div
                className="relative w-full overflow-hidden bg-slate-900 shrink-0"
                style={{
                  aspectRatio,
                  borderRadius: `${innerRadius}px`,
                }}
              >
                <Image
                  src={card.imageUrl}
                  alt={card.title}
                  fill
                  sizes="(max-width: 768px) 82vw, 32vw"
                  className="object-cover"
                />
              </div>

              <div className="px-3.5 py-3.5 sm:px-4 sm:py-4 flex items-center justify-between gap-3 w-full">
                <div className="min-w-0">
                  {card.subtitle && (
                    <span
                      className={`block text-xs font-medium tracking-[0.01em] mb-0.5 truncate ${
                        isDark ? 'text-blue-300' : 'text-blue-600'
                      }`}
                    >
                      {card.subtitle}
                    </span>
                  )}
                  <h3 className="font-display text-base sm:text-lg font-semibold tracking-tight truncate">
                    {card.title}
                  </h3>
                </div>

                <span
                  aria-hidden="true"
                  className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                    isDark
                      ? 'border-white/15 bg-white/[0.06] text-slate-200 group-hover:bg-white group-hover:text-slate-950'
                      : 'border-slate-200 bg-slate-50 text-slate-700 group-hover:bg-slate-950 group-hover:text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                </span>
              </div>
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {activeCard && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeCard.title}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            {/* Dimmed backdrop with card-matched radial gradient ambient glow */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
              transition={
                prefersReduced ? { duration: 0 } : { duration: 0.22 }
              }
              onClick={() => {
                if (closeOnBackdropClick) setActiveId(null);
              }}
              className="fixed inset-0 bg-[#04060F]/82 backdrop-blur-md"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 75% 58% at 50% ${
                    gradientPosition === 'top' ? '12%' : '88%'
                  }, ${hexToRgba(activeGlowHex, 0.34)} 0%, ${hexToRgba(
                    activeGlowHex,
                    0.12
                  )} 44%, transparent 76%)`,
                }}
              />
            </motion.div>

            {/* Expanded Modal Surface */}
            <motion.div
              layoutId={
                animationVariant === 'scale' && !prefersReduced
                  ? `mc-card-${scopeId}-${activeCard.id}`
                  : undefined
              }
              initial={
                animationVariant === 'scale' || prefersReduced
                  ? false
                  : animationVariant === 'slide'
                    ? { opacity: 0, y: 24, scale: 0.98 }
                    : { opacity: 0, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                animationVariant === 'scale' || prefersReduced
                  ? undefined
                  : animationVariant === 'slide'
                    ? { opacity: 0, y: 16, scale: 0.98 }
                    : { opacity: 0, scale: 0.97 }
              }
              transition={transition}
              style={{
                maxWidth: `${modalMaxWidth}px`,
                borderRadius: `${radius}px`,
                padding: `${inset}px`,
              }}
              className={`relative z-10 w-full border shadow-[0_40px_110px_-20px_rgba(0,0,0,0.85)] overflow-hidden ${
                isDark
                  ? 'bg-[#0B101E] border-white/15 text-white'
                  : 'bg-white border-slate-200 text-slate-950'
              }`}
            >
              <div
                className="relative w-full overflow-hidden bg-slate-900"
                style={{
                  height: `${Math.min(imageHeight, 360)}px`,
                  maxHeight: '45vh',
                  borderRadius: `${innerRadius}px`,
                }}
              >
                <Image
                  src={activeCard.imageUrl}
                  alt={activeCard.title}
                  fill
                  sizes="(max-width: 768px) 92vw, 760px"
                  className="object-cover"
                />
                {activeCard.badge && (
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-slate-950/75 border border-white/15 backdrop-blur-md px-3 py-1 text-xs font-medium text-blue-300">
                    {activeCard.badge}
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-7 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    {activeCard.subtitle && (
                      <p
                        className={`text-xs font-mono tracking-[0.01em] ${
                          isDark ? 'text-blue-300' : 'text-blue-600'
                        }`}
                      >
                        {activeCard.subtitle}
                      </p>
                    )}
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                      {activeCard.title}
                    </h3>
                  </div>

                  {showCloseButton && (
                    <button
                      type="button"
                      onClick={() => setActiveId(null)}
                      aria-label="Close details modal"
                      className={`w-9 h-9 min-w-[36px] min-h-[36px] rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                        isDark
                          ? 'border-white/15 bg-white/[0.08] text-slate-200 hover:bg-white hover:text-slate-950'
                          : 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-950 hover:text-white'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p
                  className={`text-sm sm:text-base leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {activeCard.description}
                </p>

                {activeCard.href && (
                  <div
                    className={`pt-4 border-t flex items-center justify-between gap-3 ${
                      isDark ? 'border-white/12' : 'border-slate-100'
                    }`}
                  >
                    <Link
                      href={activeCard.href}
                      onClick={() => setActiveId(null)}
                      className={`group inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold transition-colors ${
                        isDark
                          ? 'bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700'
                          : 'bg-slate-950 text-white hover:bg-blue-700'
                      }`}
                    >
                      <span>{activeCard.ctaLabel || 'Explore capability'}</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
