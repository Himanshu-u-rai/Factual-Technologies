"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  DEFAULT_DEPTH_CAROUSEL,
  type DepthCarouselConfig,
  type DepthCarouselEase,
  type DepthCarouselTiltDirection,
} from "@/lib/site-defaults";

export type DepthCarouselItem =
  | string
  | {
      id?: string;
      image: string;
      alt?: string;
      title?: string;
      subtitle?: string;
      href?: string;
    };

export interface DepthCarouselHandle {
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
}

export interface DepthCarouselProps extends Partial<DepthCarouselConfig> {
  items: DepthCarouselItem[];
  onChange?: (index: number, item: NormalizedDepthItem) => void;
  className?: string;
}

export interface NormalizedDepthItem {
  id: string;
  image: string;
  alt: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

interface InternalConfig {
  count: number;
  depth: number;
  spread: number;
  tilt: number;
  tiltDirection: DepthCarouselTiltDirection;
  visibleCards: number;
  falloff: number;
  blur: number;
  duration: number;
  ease: DepthCarouselEase;
  loop: boolean;
  cardWidth: number;
  showControls: boolean;
  autoplayDelay: number;
}

interface DragState {
  x: number;
  startPos: number;
  lastX: number;
  lastT: number;
  v: number;
  moved: boolean;
  id: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

function normalizeItem(it: DepthCarouselItem, idx: number): NormalizedDepthItem {
  if (typeof it === "string") {
    return { id: `dc-${idx}`, image: it, alt: `Slide ${idx + 1}` };
  }
  return {
    id: it.id || `dc-${idx}`,
    image: it.image,
    alt: it.alt ?? it.title ?? `Slide ${idx + 1}`,
    title: it.title,
    subtitle: it.subtitle,
    href: it.href,
  };
}

/** Easing functions matching GSAP curves natively without extra runtime dependency. */
function applyEase(t: number, ease: DepthCarouselEase): number {
  const x = clamp(t, 0, 1);
  switch (ease) {
    case "power2.inOut":
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case "expo.out":
      return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
    case "back.out": {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    case "none":
      return x;
    case "power3.out":
    default:
      return 1 - Math.pow(1 - x, 3);
  }
}

/** ReactBits DepthCarousel: 3D depth-rail card stack with momentum drag, wheel scrub, keyboard & autoplay. */
const DepthCarousel = forwardRef<DepthCarouselHandle, DepthCarouselProps>(function DepthCarousel(
  {
    items,
    cardWidth = DEFAULT_DEPTH_CAROUSEL.cardWidth,
    cardHeight = DEFAULT_DEPTH_CAROUSEL.cardHeight,
    radius = DEFAULT_DEPTH_CAROUSEL.radius,
    tint = DEFAULT_DEPTH_CAROUSEL.tint,
    depth = DEFAULT_DEPTH_CAROUSEL.depth,
    spread = DEFAULT_DEPTH_CAROUSEL.spread,
    tilt = DEFAULT_DEPTH_CAROUSEL.tilt,
    tiltDirection = DEFAULT_DEPTH_CAROUSEL.tiltDirection,
    perspective = DEFAULT_DEPTH_CAROUSEL.perspective,
    visibleCards = DEFAULT_DEPTH_CAROUSEL.visibleCards,
    falloff = DEFAULT_DEPTH_CAROUSEL.falloff,
    blur = DEFAULT_DEPTH_CAROUSEL.blur,
    duration = DEFAULT_DEPTH_CAROUSEL.duration,
    ease = DEFAULT_DEPTH_CAROUSEL.ease,
    autoplay = DEFAULT_DEPTH_CAROUSEL.autoplay,
    autoplayDelay = DEFAULT_DEPTH_CAROUSEL.autoplayDelay,
    loop = DEFAULT_DEPTH_CAROUSEL.loop,
    showControls = DEFAULT_DEPTH_CAROUSEL.showControls,
    showIndicators = DEFAULT_DEPTH_CAROUSEL.showIndicators,
    onChange,
    className = "",
  },
  ref
) {
  const data = useMemo(
    () => (Array.isArray(items) ? items : []).map(normalizeItem),
    [items]
  );
  const count = data.length;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const overlayRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const posRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRafRef = useRef<number | null>(null);
  const scaleRef = useRef(1);
  const dragRef = useRef<DragState | null>(null);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const reducedRef = useRef(false);

  const [active, setActive] = useState(0);

  const cfgObj: InternalConfig = useMemo(
    () => ({
      count,
      depth,
      spread,
      tilt,
      tiltDirection,
      visibleCards,
      falloff,
      blur,
      duration,
      ease,
      loop,
      cardWidth,
      showControls,
      autoplayDelay,
    }),
    [
      count,
      depth,
      spread,
      tilt,
      tiltDirection,
      visibleCards,
      falloff,
      blur,
      duration,
      ease,
      loop,
      cardWidth,
      showControls,
      autoplayDelay,
    ]
  );

  const cfgRef = useRef<InternalConfig>(cfgObj);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    cfgRef.current = cfgObj;
    onChangeRef.current = onChange;
  });

  const cancelTween = useCallback(() => {
    if (tweenRafRef.current !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
  }, []);

  const layout = useCallback((pos: number) => {
    const cfg = cfgRef.current;
    const n = cfg.count;
    if (!n) return;
    const dir = cfg.tiltDirection === "left" ? -1 : 1;
    const sc = scaleRef.current;

    for (let i = 0; i < n; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let d = i - pos;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }

      const back = Math.max(0, d);
      const az = Math.abs(d);
      const shown = az <= cfg.visibleCards + 0.5;

      const tz = -cfg.depth * d;
      const tx = dir * cfg.spread * d;
      const ry = dir * cfg.tilt * clamp(d, 0, 1);

      let opacity = d < 0 ? Math.max(0, 1 + d) : 1;
      if (!shown) opacity = 0;

      const brightness = Math.max(0.15, 1 - back * cfg.falloff);
      const blurPx =
        cfg.blur > 0 ? Math.min(cfg.blur, (back / Math.max(1, cfg.visibleCards)) * cfg.blur) : 0;
      const zi = Math.round(2000 - d * 20);

      el.style.transform = `translate(-50%, -50%) scale(${sc}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = opacity > 0.005 ? "visible" : "hidden";
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? "auto" : "none";

      const ov = overlayRefs.current[i];
      if (ov) ov.style.opacity = clamp(back * cfg.falloff * 1.25, 0, 0.86).toFixed(3);
    }
  }, []);

  const notify = useCallback(
    (idx: number) => {
      setActive(idx);
      const item = data[idx];
      if (item) onChangeRef.current?.(idx, item);
    },
    [data]
  );

  const tweenTo = useCallback(
    (target: number, animate: boolean) => {
      cancelTween();
      const cfg = cfgRef.current;
      const startPos = posRef.current;
      const delta = target - startPos;
      const durMs = animate && !reducedRef.current ? Math.max(0, cfg.duration) : 0;

      if (durMs <= 0 || typeof window === "undefined") {
        posRef.current = cfg.count > 0 ? ((target % cfg.count) + cfg.count) % cfg.count : 0;
        layout(posRef.current);
        return;
      }

      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = clamp(elapsed / durMs, 0, 1);
        const eased = applyEase(progress, cfg.ease);
        posRef.current = startPos + delta * eased;
        layout(posRef.current);
        if (progress < 1) {
          tweenRafRef.current = window.requestAnimationFrame(tick);
        } else {
          const n = cfgRef.current.count;
          if (n > 0) posRef.current = ((posRef.current % n) + n) % n;
          layout(posRef.current);
          tweenRafRef.current = null;
        }
      };

      tweenRafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelTween, layout]
  );

  const setFocus = useCallback(
    (rawIndex: number, animate = true) => {
      const cfg = cfgRef.current;
      const n = cfg.count;
      if (!n) return;
      const idx = cfg.loop ? ((rawIndex % n) + n) % n : clamp(rawIndex, 0, n - 1);
      let delta = idx - posRef.current;
      if (cfg.loop && n > 1) {
        delta = ((delta % n) + n) % n;
        if (delta > n / 2) delta -= n;
      }
      tweenTo(posRef.current + delta, animate);
      if (idx !== focusRef.current) {
        focusRef.current = idx;
        notify(idx);
      }
    },
    [tweenTo, notify]
  );

  const navigateBy = useCallback((step: number) => setFocus(focusRef.current + step, true), [setFocus]);

  useImperativeHandle(
    ref,
    () => ({
      next: () => navigateBy(1),
      prev: () => navigateBy(-1),
      goTo: (idx: number) => setFocus(idx, true),
    }),
    [navigateBy, setFocus]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width || 0;
      const cfg = cfgRef.current;
      const controlsSpace = cfg.showControls ? 96 : 16;
      const needed = cfg.cardWidth + Math.abs(cfg.spread) * 1.15 + controlsSpace;
      scaleRef.current = clamp(w / needed, 0.42, 1);
      layout(posRef.current);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [layout]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      // Only scrub horizontally so vertical page scrolling never gets hijacked.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
      e.preventDefault();
      cancelTween();
      const delta = e.deltaMode === 1 ? e.deltaX * 24 : e.deltaX;
      const step = clamp(delta / (cfg.cardWidth * 0.9), -0.6, 0.6);
      posRef.current += step;
      layout(posRef.current);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = setTimeout(() => setFocus(Math.round(posRef.current), true), 130);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [cancelTween, layout, setFocus]);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement | null)?.closest("a, button")) return;
      const cfg = cfgRef.current;
      if (cfg.count < 2) return;
      cancelTween();
      dragRef.current = {
        x: e.clientX,
        startPos: posRef.current,
        lastX: e.clientX,
        lastT: performance.now(),
        v: 0,
        moved: false,
        id: e.pointerId,
      };
    },
    [cancelTween]
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      const cfg = cfgRef.current;
      const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true;
        rootRef.current?.setPointerCapture?.(drag.id);
      }
      if (!drag.moved) return;
      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;
      posRef.current = drag.startPos - dx / stepPx;
      layout(posRef.current);
    },
    [layout]
  );

  const onPointerEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) return;
    const cfg = cfgRef.current;
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scaleRef.current, 40);
    const projected = posRef.current - (drag.v * 180) / stepPx;
    setFocus(Math.round(projected), true);
  }, [setFocus]);

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateBy(1);
      }
    },
    [navigateBy]
  );

  useEffect(() => {
    reducedRef.current =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!autoplay || reducedRef.current || count < 2) return;

    const root = rootRef.current;
    let hovered = false;
    let focused = false;

    const stop = () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
      autoTimerRef.current = null;
    };
    const start = () => {
      stop();
      autoTimerRef.current = setInterval(
        () => {
          if (!hovered && !focused) navigateBy(1);
        },
        Math.max(cfgRef.current.autoplayDelay, 600)
      );
    };

    const onEnter = () => {
      hovered = true;
    };
    const onLeave = () => {
      hovered = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = () => {
      focused = false;
    };

    root?.addEventListener("mouseenter", onEnter);
    root?.addEventListener("mouseleave", onLeave);
    root?.addEventListener("focusin", onFocusIn);
    root?.addEventListener("focusout", onFocusOut);
    start();

    return () => {
      stop();
      root?.removeEventListener("mouseenter", onEnter);
      root?.removeEventListener("mouseleave", onLeave);
      root?.removeEventListener("focusin", onFocusIn);
      root?.removeEventListener("focusout", onFocusOut);
    };
  }, [autoplay, autoplayDelay, count, navigateBy]);

  useEffect(() => {
    layout(posRef.current);
  }, [layout, cfgObj, radius]);

  useEffect(
    () => () => {
      cancelTween();
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    },
    [cancelTween]
  );

  return (
    <div
      ref={rootRef}
      className={`ft-depth-carousel ${className}`.trim()}
      style={{ "--dc-perspective": `${perspective}px` } as CSSProperties}
      role="group"
      aria-roledescription="carousel"
      aria-label="Depth carousel"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div className="ft-depth-carousel__stage">
        {data.map((item, i) => {
          const isFront = active === i;
          return (
            <div
              key={item.id}
              className="ft-depth-carousel__card"
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              style={{
                width: cardWidth,
                height: cardHeight,
                borderRadius: radius,
              }}
              aria-roledescription="slide"
              aria-label={item.title || `${i + 1} of ${count}`}
              aria-hidden={!isFront}
              data-active={isFront ? "true" : "false"}
              onClick={() => {
                if (dragRef.current?.moved) return;
                if (!isFront) setFocus(i, true);
              }}
            >
              <Image
                src={item.image}
                alt={item.alt}
                fill
                unoptimized={!item.image.startsWith("/")}
                sizes={`${cardWidth}px`}
                draggable={false}
                className="ft-depth-carousel__img"
              />
              <span
                className="ft-depth-carousel__tint"
                ref={(el) => {
                  overlayRefs.current[i] = el;
                }}
                style={{ background: tint }}
              />
            </div>
          );
        })}
      </div>

      {showControls && count > 1 && (
        <>
          <button
            type="button"
            className="ft-depth-carousel__arrow ft-depth-carousel__arrow--prev"
            aria-label="Previous slide"
            onClick={() => navigateBy(-1)}
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ft-depth-carousel__arrow ft-depth-carousel__arrow--next"
            aria-label="Next slide"
            onClick={() => navigateBy(1)}
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </>
      )}

      {showIndicators && count > 1 && (
        <div className="ft-depth-carousel__dots" role="tablist" aria-label="Slides">
          {data.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`Go to slide ${i + 1}`}
              data-active={active === i ? "true" : "false"}
              className="ft-depth-carousel__dot"
              onClick={() => setFocus(i, true)}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default DepthCarousel;
