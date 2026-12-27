"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import type {
  DesignGalleryItem,
  MasonryAnimateFrom,
  MasonryCaptionsMode,
  MasonryColumnsMode,
  MasonryHoverEffect,
} from "@/lib/site-defaults";

export interface MasonryProps {
  items: DesignGalleryItem[];
  columns?: MasonryColumnsMode;
  columnWidth?: number;
  gap?: number;
  radius?: number;
  animateFrom?: MasonryAnimateFrom;
  stagger?: number;
  duration?: number;
  bounce?: number;
  blurToFocus?: boolean;
  hoverEffect?: MasonryHoverEffect;
  focusOnHover?: boolean;
  captions?: MasonryCaptionsMode;
  parallax?: number;
  lightbox?: boolean;
  draggable?: boolean;
  revealOnScroll?: boolean;
  onReorder?: (nextItems: DesignGalleryItem[]) => void;
  className?: string;
}

interface PlacedCard {
  id: string;
  item: DesignGalleryItem;
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface SpringState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  vScale: number;
  opacity: number;
  vOpacity: number;
  blur: number;
  vBlur: number;
  delayMs: number;
  initialized: boolean;
}

/** Deterministic pseudo-random seed per item (safe and pure across SSR and client renders). */
function hashItemSeed(id: string, index: number): number {
  let h = 2166136261 ^ index;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function resolveColumnCount(
  containerWidth: number,
  columns: MasonryColumnsMode,
  columnWidth: number,
  gap: number
): number {
  if (containerWidth <= 480) return columns === "auto" ? 2 : Math.min(2, columns);
  if (containerWidth <= 768 && columns === "auto") return 2;
  if (typeof columns === "number") {
    if (containerWidth < 640) return Math.min(2, columns);
    if (containerWidth < 900) return Math.min(3, columns);
    return Math.max(1, Math.min(6, columns));
  }
  const safeColWidth = Math.max(120, columnWidth);
  return Math.max(1, Math.min(6, Math.floor((containerWidth + gap) / (safeColWidth + gap))));
}

function computeMasonryLayout(
  items: DesignGalleryItem[],
  measuredRatios: Record<string, number>,
  containerWidth: number,
  columns: MasonryColumnsMode,
  columnWidth: number,
  gap: number
): { placed: PlacedCard[]; totalHeight: number; colCount: number } {
  const width = containerWidth > 0 ? containerWidth : 1120;
  const effGap = width <= 480 ? Math.min(gap, 12) : gap;
  const colCount = resolveColumnCount(width, columns, columnWidth, effGap);
  const colW = Math.max(100, (width - effGap * (colCount - 1)) / colCount);
  const colHeights = new Array<number>(colCount).fill(0);

  const placed: PlacedCard[] = items.map((item, index) => {
    let minCol = 0;
    for (let c = 1; c < colCount; c += 1) {
      if (colHeights[c] < colHeights[minCol]) minCol = c;
    }
    const hintRatio =
      item.width > 0 && item.height > 0 ? item.height / item.width : 0.78;
    const ratio = measuredRatios[item.id] ?? hintRatio;
    const safeRatio = Math.max(0.45, Math.min(1.65, ratio));
    const h = Math.round(colW * safeRatio);
    const x = Math.round(minCol * (colW + effGap));
    const y = Math.round(colHeights[minCol]);
    colHeights[minCol] += h + effGap;
    return {
      id: item.id,
      item,
      index,
      x,
      y,
      w: Math.round(colW),
      h,
    };
  });

  const maxH = colHeights.length ? Math.max(...colHeights) - effGap : 0;
  return { placed, totalHeight: Math.max(0, Math.round(maxH)), colCount };
}

function computeStartOffsets(
  animateFrom: MasonryAnimateFrom,
  card: PlacedCard,
  containerWidth: number,
  containerHeight: number,
  blurToFocus: boolean
): { x: number; y: number; scale: number; opacity: number; blur: number } {
  if (animateFrom === "none") {
    return { x: card.x, y: card.y, scale: 1, opacity: 1, blur: 0 };
  }
  const blur = blurToFocus ? 10 : 0;
  let effective = animateFrom;
  if (animateFrom === "random") {
    const dirs: Array<Exclude<MasonryAnimateFrom, "random" | "none">> = [
      "bottom",
      "top",
      "left",
      "right",
      "center",
    ];
    effective = dirs[Math.floor(hashItemSeed(card.id, card.index) * dirs.length)] ?? "bottom";
  }

  switch (effective) {
    case "top":
      return { x: card.x, y: card.y - 72, scale: 0.94, opacity: 0, blur };
    case "left":
      return { x: card.x - 84, y: card.y, scale: 0.94, opacity: 0, blur };
    case "right":
      return { x: card.x + 84, y: card.y, scale: 0.94, opacity: 0, blur };
    case "center": {
      const cx = containerWidth / 2 - card.w / 2;
      const cy = Math.min(containerHeight * 0.45, card.y + 40);
      return {
        x: card.x + (cx - card.x) * 0.25,
        y: card.y + (cy - card.y) * 0.25,
        scale: 0.86,
        opacity: 0,
        blur,
      };
    }
    case "bottom":
    default:
      return { x: card.x, y: card.y + 72, scale: 0.94, opacity: 0, blur };
  }
}

function stepDampedSpring(
  val: number,
  vel: number,
  target: number,
  omega: number,
  zeta: number,
  dt: number
): [number, number] {
  const f = -omega * omega * (val - target) - 2 * zeta * omega * vel;
  const nextVel = vel + f * dt;
  const nextVal = val + nextVel * dt;
  return [nextVal, nextVel];
}

function isExternalHref(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/** Spring bin-packed Masonry gallery with FLIP Lightbox, drag-to-reorder, parallax, and hover effects. */
export default function Masonry({
  items,
  columns = "auto",
  columnWidth = 240,
  gap = 14,
  radius = 14,
  animateFrom = "bottom",
  stagger = 0.05,
  duration = 0.6,
  bounce = 0.15,
  blurToFocus = true,
  hoverEffect = "zoom",
  focusOnHover = false,
  captions = "hover",
  parallax = 0,
  lightbox = true,
  draggable = true,
  revealOnScroll = true,
  onReorder,
  className = "",
}: MasonryProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const imgRefs = useRef<Map<string, HTMLImageElement>>(new Map());
  const parallaxRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const springMapRef = useRef<Map<string, SpringState>>(new Map());
  const springLoopRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const revealStartTimeRef = useRef<number>(0);
  const hasRevealedRef = useRef<boolean>(!revealOnScroll);

  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [measuredRatios, setMeasuredRatios] = useState<Record<string, number>>({});
  const [loadedIds, setLoadedIds] = useState<Record<string, true>>({});
  const [localOrder, setLocalOrder] = useState<{ sig: string; ids: string[] } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [scrollRevealed, setScrollRevealed] = useState<boolean>(!revealOnScroll);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({ w: 1280, h: 800 });

  const dragMetaRef = useRef<{
    id: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    baseX: number;
    baseY: number;
    dx: number;
    dy: number;
    active: boolean;
    suppressNextClick: boolean;
  } | null>(null);

  const lightboxImgRef = useRef<HTMLImageElement | null>(null);
  const lightboxCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);

  const itemsSig = useMemo(() => items.map((it) => it.id).join("|"), [items]);

  const orderedItems = useMemo(() => {
    if (!localOrder || localOrder.sig !== itemsSig) return items;
    const byId = new Map(items.map((it) => [it.id, it]));
    const reordered = localOrder.ids
      .map((id) => byId.get(id))
      .filter((it): it is DesignGalleryItem => Boolean(it));
    return reordered.length === items.length ? reordered : items;
  }, [items, itemsSig, localOrder]);

  const effectiveAnimateFrom: MasonryAnimateFrom = prefersReduced ? "none" : animateFrom;
  const effectiveBlur = prefersReduced ? false : blurToFocus;
  const effectiveParallax = prefersReduced ? 0 : Math.max(0, Math.min(1, parallax));
  const effectiveReveal = prefersReduced ? false : revealOnScroll;
  const isRevealed = !effectiveReveal || scrollRevealed;

  const layout = useMemo(
    () =>
      computeMasonryLayout(
        orderedItems,
        measuredRatios,
        containerWidth,
        columns,
        columnWidth,
        gap
      ),
    [orderedItems, measuredRatios, containerWidth, columns, columnWidth, gap]
  );

  const layoutRef = useRef(layout);
  const orderedItemsRef = useRef(orderedItems);
  useEffect(() => {
    layoutRef.current = layout;
    orderedItemsRef.current = orderedItems;
  });

  // Measure container width & viewport size with ResizeObserver.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const syncSize = () => {
      const nextW = Math.round(el.getBoundingClientRect().width);
      if (nextW > 0) setContainerWidth((prev) => (prev !== nextW ? nextW : prev));
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    const raf = window.requestAnimationFrame(syncSize);
    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(raf);
    }
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  // Reveal on scroll with initial viewport rect check via rAF/IntersectionObserver.
  useEffect(() => {
    hasRevealedRef.current = !effectiveReveal || scrollRevealed;
    if (!effectiveReveal) {
      if (!revealStartTimeRef.current) revealStartTimeRef.current = performance.now();
      return;
    }
    const el = containerRef.current;
    if (!el || scrollRevealed) return;

    const triggerReveal = () => {
      if (hasRevealedRef.current) return;
      hasRevealedRef.current = true;
      revealStartTimeRef.current = performance.now();
      setScrollRevealed(true);
    };

    const raf = window.requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 220 && rect.bottom > -40) {
        triggerReveal();
      }
    });

    if (typeof IntersectionObserver === "undefined") {
      return () => window.cancelAnimationFrame(raf);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerReveal();
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 260px 0px" }
    );
    io.observe(el);
    return () => {
      window.cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [effectiveReveal, scrollRevealed]);

  // Mark already-cached images loaded cleanly after hydration/mount via rAF.
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const updates: string[] = [];
      const ratioUpdates: Record<string, number> = {};
      imgRefs.current.forEach((img, id) => {
        if (img.complete && img.naturalWidth > 0) {
          if (!loadedIds[id]) updates.push(id);
          const item = orderedItemsRef.current.find((it) => it.id === id);
          if (item && (!item.width || !item.height)) {
            ratioUpdates[id] = img.naturalHeight / img.naturalWidth;
          }
        }
      });
      if (updates.length > 0) {
        setLoadedIds((prev) => {
          const next = { ...prev };
          updates.forEach((id) => {
            next[id] = true;
          });
          return next;
        });
      }
      if (Object.keys(ratioUpdates).length > 0) {
        setMeasuredRatios((prev) => ({ ...prev, ...ratioUpdates }));
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [orderedItems, loadedIds]);

  // 240Hz sub-stepped spring solver driving direct GPU transforms.
  const startSpringLoop = useCallback(() => {
    if (springLoopRef.current !== null || typeof window === "undefined") return;

    const tick = (now: number) => {
      const prevTime = lastFrameTimeRef.current || now;
      const frameDt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      lastFrameTimeRef.current = now;

      const subSteps = 4;
      const dt = frameDt / subSteps;
      const safeDuration = Math.max(0.2, Math.min(1.5, duration));
      const omega = 5.4 / safeDuration;
      const zeta = Math.max(0.2, 1 - Math.max(0, Math.min(0.9, bounce)) * 0.78);
      const elapsedSinceReveal = now - (revealStartTimeRef.current || now);

      let anyMoving = false;
      const currentPlaced = layoutRef.current.placed;

      for (const card of currentPlaced) {
        const node = itemRefs.current.get(card.id);
        if (!node) continue;

        let state = springMapRef.current.get(card.id);
        if (!state || !state.initialized) {
          const initial = computeStartOffsets(
            effectiveAnimateFrom,
            card,
            containerWidth || 1120,
            layoutRef.current.totalHeight,
            effectiveBlur
          );
          state = {
            x: initial.x,
            y: initial.y,
            vx: 0,
            vy: 0,
            scale: initial.scale,
            vScale: 0,
            opacity: initial.opacity,
            vOpacity: 0,
            blur: initial.blur,
            vBlur: 0,
            delayMs: card.index * Math.max(0, stagger) * 1000,
            initialized: true,
          };
          springMapRef.current.set(card.id, state);
        }

        const activeDrag = dragMetaRef.current;
        if (activeDrag && activeDrag.active && activeDrag.id === card.id) {
          const targetDragX = activeDrag.baseX + activeDrag.dx;
          const targetDragY = activeDrag.baseY + activeDrag.dy;
          state.x = targetDragX;
          state.y = targetDragY;
          state.vx = 0;
          state.vy = 0;
          state.scale = 1;
          state.opacity = 1;
          state.blur = 0;
          node.style.transform = `translate3d(${targetDragX.toFixed(2)}px, ${targetDragY.toFixed(2)}px, 0)`;
          node.style.opacity = "1";
          node.style.filter = "none";
          anyMoving = true;
          continue;
        }

        if (!hasRevealedRef.current || elapsedSinceReveal < state.delayMs) {
          anyMoving = true;
          node.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) scale(${state.scale.toFixed(4)})`;
          node.style.opacity = String(state.opacity.toFixed(3));
          node.style.filter = state.blur > 0.2 ? `blur(${state.blur.toFixed(2)}px)` : "none";
          continue;
        }

        if (prefersReduced) {
          state.x = card.x;
          state.y = card.y;
          state.scale = 1;
          state.opacity = 1;
          state.blur = 0;
          node.style.transform = `translate3d(${card.x}px, ${card.y}px, 0)`;
          node.style.opacity = "1";
          node.style.filter = "none";
          continue;
        }

        for (let step = 0; step < subSteps; step += 1) {
          [state.x, state.vx] = stepDampedSpring(state.x, state.vx, card.x, omega, zeta, dt);
          [state.y, state.vy] = stepDampedSpring(state.y, state.vy, card.y, omega, zeta, dt);
          [state.scale, state.vScale] = stepDampedSpring(
            state.scale,
            state.vScale,
            1,
            omega,
            zeta,
            dt
          );
          [state.opacity, state.vOpacity] = stepDampedSpring(
            state.opacity,
            state.vOpacity,
            1,
            omega * 1.15,
            1,
            dt
          );
          [state.blur, state.vBlur] = stepDampedSpring(
            state.blur,
            state.vBlur,
            0,
            omega * 1.1,
            1,
            dt
          );
        }

        const moving =
          Math.abs(state.x - card.x) > 0.25 ||
          Math.abs(state.y - card.y) > 0.25 ||
          Math.abs(state.vx) > 0.4 ||
          Math.abs(state.vy) > 0.4 ||
          Math.abs(state.scale - 1) > 0.002 ||
          Math.abs(state.opacity - 1) > 0.01 ||
          state.blur > 0.15;

        if (moving) {
          anyMoving = true;
        } else {
          state.x = card.x;
          state.y = card.y;
          state.vx = 0;
          state.vy = 0;
          state.scale = 1;
          state.vScale = 0;
          state.opacity = 1;
          state.vOpacity = 0;
          state.blur = 0;
          state.vBlur = 0;
        }

        node.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) scale(${state.scale.toFixed(4)})`;
        node.style.opacity = state.opacity >= 0.999 ? "1" : state.opacity.toFixed(3);
        node.style.filter = state.blur > 0.2 ? `blur(${state.blur.toFixed(2)}px)` : "none";
      }

      if (anyMoving) {
        springLoopRef.current = window.requestAnimationFrame(tick);
      } else {
        springLoopRef.current = null;
      }
    };

    lastFrameTimeRef.current = performance.now();
    springLoopRef.current = window.requestAnimationFrame(tick);
  }, [bounce, containerWidth, duration, effectiveAnimateFrom, effectiveBlur, prefersReduced, stagger]);

  // Settle springs whenever layout, reveal state, or animation preset values change.
  useEffect(() => {
    hasRevealedRef.current = isRevealed;
    if (isRevealed && !revealStartTimeRef.current) {
      revealStartTimeRef.current = performance.now();
    }
    const validIds = new Set(layout.placed.map((p) => p.id));
    Array.from(springMapRef.current.keys()).forEach((key) => {
      if (!validIds.has(key)) springMapRef.current.delete(key);
    });
    startSpringLoop();
    return () => {
      if (springLoopRef.current !== null) {
        window.cancelAnimationFrame(springLoopRef.current);
        springLoopRef.current = null;
      }
    };
  }, [layout, isRevealed, startSpringLoop]);

  // Vertical scroll parallax on .ft-masonry-parallax wrapper when parallax > 0.
  useEffect(() => {
    if (effectiveParallax <= 0 || typeof window === "undefined") {
      parallaxRefs.current.forEach((span) => {
        span.style.transform = "";
      });
      return;
    }

    let rafId: number | null = null;
    const maxShift = effectiveParallax * 28;
    const scaleBoost = 1 + effectiveParallax * 0.14;

    const updateParallax = () => {
      rafId = null;
      const vh = window.innerHeight || 900;
      parallaxRefs.current.forEach((span) => {
        const rect = span.getBoundingClientRect();
        const centerProgress = (rect.top + rect.height / 2 - vh / 2) / (vh * 0.75);
        const clamped = Math.max(-1, Math.min(1, centerProgress));
        const shiftY = clamped * maxShift;
        span.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) scale(${scaleBoost.toFixed(3)})`;
      });
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [effectiveParallax, layout]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (hoverEffect !== "tilt" || prefersReduced || draggingId) return;
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    target.style.setProperty("--masonry-tilt-x", `${(-ny * 9).toFixed(2)}deg`);
    target.style.setProperty("--masonry-tilt-y", `${(nx * 9).toFixed(2)}deg`);
  };

  const resetCardTilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--masonry-tilt-x");
    e.currentTarget.style.removeProperty("--masonry-tilt-y");
  };

  const handleItemPointerDown = (card: PlacedCard, e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0 || orderedItemsRef.current.length < 2) return;
    dragMetaRef.current = {
      id: card.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      baseX: card.x,
      baseY: card.y,
      dx: 0,
      dy: 0,
      active: false,
      suppressNextClick: false,
    };
  };

  const handleItemPointerMove = (card: PlacedCard, e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.id !== card.id || meta.pointerId !== e.pointerId) return;

    const dx = e.clientX - meta.startClientX;
    const dy = e.clientY - meta.startClientY;
    if (!meta.active && Math.hypot(dx, dy) < 6) return;

    if (!meta.active) {
      meta.active = true;
      meta.suppressNextClick = true;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDraggingId(card.id);
    }

    meta.dx = dx;
    meta.dy = dy;
    startSpringLoop();

    const dragCenterX = meta.baseX + meta.dx + card.w / 2;
    const dragCenterY = meta.baseY + meta.dy + card.h / 2;
    const placed = layoutRef.current.placed;
    const fromIdx = placed.findIndex((p) => p.id === meta.id);
    if (fromIdx === -1) return;

    let swapIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < placed.length; i += 1) {
      if (i === fromIdx) continue;
      const candidate = placed[i];
      const cx = candidate.x + candidate.w / 2;
      const cy = candidate.y + candidate.h / 2;
      const dist = Math.hypot(dragCenterX - cx, dragCenterY - cy);
      if (dist < Math.min(candidate.w, candidate.h) * 0.5 && dist < bestDist) {
        bestDist = dist;
        swapIdx = i;
      }
    }

    if (swapIdx !== -1) {
      const nextList = [...orderedItemsRef.current];
      const [moved] = nextList.splice(fromIdx, 1);
      nextList.splice(swapIdx, 0, moved);
      orderedItemsRef.current = nextList;
      setLocalOrder({ sig: itemsSig, ids: nextList.map((it) => it.id) });
      onReorder?.(nextList);
    }
  };

  const finishDrag = (card: PlacedCard, e: React.PointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.id !== card.id || meta.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const wasDragging = meta.active;
    if (!wasDragging) {
      dragMetaRef.current = null;
      return;
    }
    meta.active = false;
    setDraggingId(null);
    startSpringLoop();
    window.setTimeout(() => {
      if (dragMetaRef.current && !dragMetaRef.current.active) {
        dragMetaRef.current = null;
      }
    }, 60);
  };

  const openLightboxAt = (card: PlacedCard, triggerEl: HTMLElement | null) => {
    if (!lightbox) return;
    if (dragMetaRef.current?.suppressNextClick) return;
    const imgNode = triggerEl?.querySelector("img");
    originRectRef.current =
      imgNode?.getBoundingClientRect() ?? triggerEl?.getBoundingClientRect() ?? null;
    setLightboxIndex(card.index);
  };

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      originRectRef.current = null;
      setLightboxIndex((prev) => {
        if (prev === null || orderedItems.length === 0) return null;
        return (prev + delta + orderedItems.length) % orderedItems.length;
      });
    },
    [orderedItems.length]
  );

  useEffect(() => {
    if (lightboxIndex === null || typeof window === "undefined") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lightboxCloseBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, closeLightbox, stepLightbox]);

  const activeLightboxItem = lightboxIndex !== null ? orderedItems[lightboxIndex] ?? null : null;
  const lightboxGeometry = useMemo(() => {
    if (!activeLightboxItem) return { left: 0, top: 0, width: 640, height: 480 };
    const maxW = Math.min(1080, viewportSize.w * 0.86);
    const maxH = Math.min(760, viewportSize.h * 0.74);
    const ratio =
      measuredRatios[activeLightboxItem.id] ??
      (activeLightboxItem.width > 0 && activeLightboxItem.height > 0
        ? activeLightboxItem.height / activeLightboxItem.width
        : 0.75);
    let targetW = maxW;
    let targetH = targetW * ratio;
    if (targetH > maxH) {
      targetH = maxH;
      targetW = targetH / ratio;
    }
    return {
      left: Math.round((viewportSize.w - targetW) / 2),
      top: Math.round((viewportSize.h - targetH) / 2 - 22),
      width: Math.round(targetW),
      height: Math.round(targetH),
    };
  }, [activeLightboxItem, measuredRatios, viewportSize]);

  useEffect(() => {
    const imgEl = lightboxImgRef.current;
    const origin = originRectRef.current;
    if (!imgEl || !origin || prefersReduced || !activeLightboxItem) return;
    originRectRef.current = null;
    const dx = origin.left - lightboxGeometry.left;
    const dy = origin.top - lightboxGeometry.top;
    const sx = origin.width / Math.max(1, lightboxGeometry.width);
    const sy = origin.height / Math.max(1, lightboxGeometry.height);
    imgEl.animate(
      [
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
        { transform: "translate3d(0, 0, 0) scale(1, 1)" },
      ],
      {
        duration: 380,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      }
    );
  }, [activeLightboxItem, lightboxGeometry, prefersReduced]);

  const lightboxPortal =
    activeLightboxItem && typeof document !== "undefined"
      ? createPortal(
          <div
            className="ft-masonry-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title || "Design work lightbox"}
          >
            <div
              className="ft-masonry-lightbox-backdrop"
              onClick={closeLightbox}
              aria-hidden="true"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={lightboxImgRef}
              src={activeLightboxItem.img}
              alt={activeLightboxItem.title || "Design showcase preview"}
              className="ft-masonry-lightbox-image shadow-2xl"
              style={{
                left: `${lightboxGeometry.left}px`,
                top: `${lightboxGeometry.top}px`,
                width: `${lightboxGeometry.width}px`,
                height: `${lightboxGeometry.height}px`,
                borderRadius: `${Math.min(radius + 4, 24)}px`,
              }}
              onClick={closeLightbox}
            />
            <div
              className="ft-masonry-lightbox-caption"
              style={{ top: `${lightboxGeometry.top + lightboxGeometry.height + 16}px` }}
            >
              {activeLightboxItem.title && (
                <span className="font-semibold text-white">{activeLightboxItem.title}</span>
              )}
              {activeLightboxItem.description && (
                <span className="text-slate-300 text-xs sm:text-sm max-w-xl">
                  {activeLightboxItem.description}
                </span>
              )}
              {activeLightboxItem.url &&
                (isExternalHref(activeLightboxItem.url) ? (
                  <a
                    href={activeLightboxItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Open project</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link href={activeLightboxItem.url} onClick={closeLightbox}>
                    <span>Open case study</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ))}
            </div>
            <button
              ref={lightboxCloseBtnRef}
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="ft-masonry-lightbox-btn top-5 right-5"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            {orderedItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous design item"
                  className="ft-masonry-lightbox-btn top-1/2 -translate-y-1/2 left-4 sm:left-6"
                >
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next design item"
                  className="ft-masonry-lightbox-btn top-1/2 -translate-y-1/2 right-4 sm:right-6"
                >
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <div
        ref={containerRef}
        className={`ft-masonry ${className}`}
        data-hover={hoverEffect}
        data-captions={captions}
        style={
          {
            height: `${layout.totalHeight}px`,
            "--masonry-radius": `${radius}px`,
          } as React.CSSProperties
        }
        onMouseLeave={() => setHoveredId(null)}
      >
        {layout.placed.map((card) => {
          const isLoaded = Boolean(loadedIds[card.id]);
          const isDimmed = focusOnHover && hoveredId !== null && hoveredId !== card.id;
          const isDragging = draggingId === card.id;

          const cardInner = (
            <div className="ft-masonry-media">
              <span
                ref={(el) => {
                  if (el) parallaxRefs.current.set(card.id, el);
                  else parallaxRefs.current.delete(card.id);
                }}
                className="ft-masonry-parallax"
              >
                <Image
                  ref={(el) => {
                    if (el) imgRefs.current.set(card.id, el);
                    else imgRefs.current.delete(card.id);
                  }}
                  src={card.item.img}
                  alt={card.item.title || "Project UI preview"}
                  fill
                  unoptimized={!card.item.img.startsWith("/")}
                  sizes={`(max-width: 640px) 92vw, ${Math.max(220, card.w + 40)}px`}
                  data-loaded={isLoaded ? "true" : "false"}
                  className="ft-masonry-image"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    setLoadedIds((prev) => (prev[card.id] ? prev : { ...prev, [card.id]: true }));
                    if (
                      img.naturalWidth > 0 &&
                      img.naturalHeight > 0 &&
                      (!card.item.width || !card.item.height)
                    ) {
                      const nextRatio = img.naturalHeight / img.naturalWidth;
                      setMeasuredRatios((prev) =>
                        prev[card.id] === nextRatio ? prev : { ...prev, [card.id]: nextRatio }
                      );
                    }
                  }}
                />
              </span>

              {captions !== "none" && (card.item.title || card.item.description) && (
                <div className="ft-masonry-caption" data-mode={captions}>
                  {card.item.title && <span className="ft-masonry-title">{card.item.title}</span>}
                  {card.item.description && (
                    <span className="ft-masonry-text line-clamp-2">{card.item.description}</span>
                  )}
                </div>
              )}
            </div>
          );

          return (
            <div
              key={card.id}
              ref={(el) => {
                if (el) itemRefs.current.set(card.id, el);
                else itemRefs.current.delete(card.id);
              }}
              className="ft-masonry-item"
              data-dragging={isDragging ? "true" : "false"}
              data-dimmed={isDimmed ? "true" : "false"}
              data-hidden={!isRevealed ? "true" : "false"}
              style={{
                width: `${card.w}px`,
                height: `${card.h}px`,
                transform: `translate3d(${card.x}px, ${card.y}px, 0)`,
              }}
              onMouseEnter={() => setHoveredId(card.id)}
              onPointerDown={(e) => handleItemPointerDown(card, e)}
              onPointerMove={(e) => handleItemPointerMove(card, e)}
              onPointerUp={(e) => finishDrag(card, e)}
              onPointerCancel={(e) => finishDrag(card, e)}
            >
              {lightbox ? (
                <button
                  type="button"
                  onClick={(e) => openLightboxAt(card, e.currentTarget)}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={resetCardTilt}
                  aria-label={card.item.title ? `Inspect ${card.item.title}` : "Inspect design shot"}
                  className="ft-masonry-card"
                >
                  {cardInner}
                </button>
              ) : card.item.url ? (
                isExternalHref(card.item.url) ? (
                  <a
                    href={card.item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onPointerMove={handleCardPointerMove}
                    onPointerLeave={resetCardTilt}
                    className="ft-masonry-card"
                  >
                    {cardInner}
                  </a>
                ) : (
                  <Link
                    href={card.item.url}
                    onPointerMove={handleCardPointerMove}
                    onPointerLeave={resetCardTilt}
                    className="ft-masonry-card"
                  >
                    {cardInner}
                  </Link>
                )
              ) : (
                <div
                  className="ft-masonry-card cursor-default"
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={resetCardTilt}
                >
                  {cardInner}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {lightboxPortal}
    </>
  );
}
