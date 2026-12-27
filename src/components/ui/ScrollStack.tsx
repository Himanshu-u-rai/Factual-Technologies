"use client";

import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface ScrollStackItemProps {
  children?: ReactNode;
  itemClassName?: string;
  style?: CSSProperties;
}

export interface ScrollStackProps {
  children?: ReactNode;
  className?: string;
  innerClassName?: string;
  itemDistance?: number;
  itemStackDistance?: number;
  stackPosition?: number | string;
  itemScale?: number;
  baseScale?: number;
  dimAmount?: number;
  blurAmount?: number;
  tiltAmount?: number;
  rotationAmount?: number;
  holdDistance?: number;
  smoothScroll?: boolean;
  snap?: boolean;
  useWindowScroll?: boolean;
  onStackComplete?: () => void;
}

interface ResolvedStackConfig {
  itemDistance: number;
  itemStackDistance: number;
  stackPosition: number | string;
  itemScale: number;
  baseScale: number;
  dimAmount: number;
  blurAmount: number;
  tiltAmount: number;
  rotationAmount: number;
  holdDistance: number;
  smoothScroll: boolean;
  snap: boolean;
  onStackComplete?: () => void;
}

const DEFAULT_CARD_ELEVATION = [
  "0 0 0 1px rgba(15, 23, 42, 0.07)",
  "0 -10px 36px -14px rgba(2, 6, 23, 0.25)",
  "0 22px 44px -20px rgba(2, 6, 23, 0.35)",
].join(", ");

function resolveLengthPx(value: number | string, viewportSpan: number): number {
  if (typeof value === "number") return value;
  const trimmed = String(value).trim();
  if (trimmed.endsWith("%")) return (parseFloat(trimmed) / 100) * viewportSpan;
  return parseFloat(trimmed) || 0;
}

function toCssLength(value: number | string): string {
  return typeof value === "number" ? `${value}px` : value;
}

function hasScrollableAncestor(node: Element | null, boundary: Element, delta: number): boolean {
  for (let el: Element | null = node; el && el !== boundary; el = el.parentElement) {
    if (el.scrollHeight <= el.clientHeight + 1) continue;
    const oy = getComputedStyle(el).overflowY;
    if (oy !== "auto" && oy !== "scroll") continue;
    if (delta > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) {
      return true;
    }
  }
  return false;
}

/** Single sticky card inside ScrollStack with hardware-accelerated transform & dim veil. */
export function ScrollStackItem({ children, itemClassName = "", style }: ScrollStackItemProps) {
  return (
    <div
      className={`relative box-border w-full origin-top rounded-[24px] sm:rounded-[28px] bg-white text-slate-950 will-change-transform ${itemClassName}`.trim()}
      style={{ boxShadow: DEFAULT_CARD_ELEVATION, ...style }}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] bg-slate-950 opacity-[var(--stack-dim,0)]"
      />
    </div>
  );
}

/** Sticky scroll-pinning card stack using native position:sticky and rAF transform diffing. */
export default function ScrollStack({
  children,
  className = "",
  innerClassName = "px-[clamp(1rem,6%,5rem)]",
  itemDistance = 100,
  itemStackDistance = 24,
  stackPosition = "15%",
  itemScale = 0.05,
  baseScale = 0.8,
  dimAmount = 0.2,
  blurAmount = 0,
  tiltAmount = 0,
  rotationAmount = 0,
  holdDistance = 200,
  smoothScroll = true,
  snap = false,
  useWindowScroll = false,
  onStackComplete,
}: ScrollStackProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const configRef = useRef<ResolvedStackConfig | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const [compactMobile, setCompactMobile] = useState(false);
  const items = Children.toArray(children);

  useEffect(() => {
    if (!useWindowScroll || typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompactMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [useWindowScroll]);

  const effectiveItemDistance = compactMobile ? Math.min(itemDistance, 22) : itemDistance;
  const effectiveStackDistance = compactMobile
    ? Math.min(itemStackDistance, 14)
    : itemStackDistance;
  const effectiveHoldDistance = compactMobile ? Math.min(holdDistance, 24) : holdDistance;

  useLayoutEffect(() => {
    configRef.current = {
      itemDistance: effectiveItemDistance,
      itemStackDistance: effectiveStackDistance,
      stackPosition,
      itemScale,
      baseScale,
      dimAmount,
      blurAmount,
      tiltAmount,
      rotationAmount,
      holdDistance: effectiveHoldDistance,
      smoothScroll,
      snap,
      onStackComplete,
    };
    wakeRef.current?.();
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const spacer = spacerRef.current;
    if (!root || !track || !spacer || typeof window === "undefined") return undefined;

    const isWindowMode = useWindowScroll;
    const scrollTarget: Window | HTMLDivElement = isWindowMode ? window : root;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const valueCache = new Map<string, string | number>();

    let layoutRaf = 0;
    let glideRaf = 0;
    let snapTimeout = 0;
    let stackFinished = false;
    let isGliding = false;
    let isPointerDown = false;
    let currY = 0;
    let destY = 0;
    let lastWrittenY = 0;
    let lastStamp = 0;
    let snapTargets: number[] = [];
    let snapRadius = 0;

    const getScrollY = () => (isWindowMode ? window.scrollY : root.scrollTop);
    const getMaxScrollY = () =>
      isWindowMode
        ? document.documentElement.scrollHeight - window.innerHeight
        : root.scrollHeight - root.clientHeight;
    const setScrollY = (y: number) => {
      lastWrittenY = y;
      scrollTarget.scrollTo({ top: y, behavior: "instant" });
    };

    const commitCached = <T extends string | number>(
      key: string,
      next: T,
      apply: (val: T) => void
    ) => {
      if (valueCache.get(key) === next) return false;
      valueCache.set(key, next);
      apply(next);
      return true;
    };

    const syncFrame = () => {
      layoutRaf = 0;
      const cfg = configRef.current;
      const slotNodes = (Array.from(track.children) as HTMLElement[]).filter((el) =>
        el.hasAttribute("data-stack-slot")
      );
      if (!cfg || slotNodes.length === 0) return;

      const viewH = isWindowMode ? window.innerHeight : root.clientHeight;
      const viewTop = isWindowMode ? 0 : root.getBoundingClientRect().top + root.clientTop;
      const pinStart = resolveLengthPx(cfg.stackPosition, viewH);
      const stepOffset = cfg.itemStackDistance;
      const heights = slotNodes.map((n) => n.offsetHeight);
      const rectsTop = slotNodes.map((n) => n.getBoundingClientRect().top);
      const finalPin = pinStart + (slotNodes.length - 1) * stepOffset;
      const topPad = isWindowMode ? 0 : pinStart;
      const tailPad =
        cfg.holdDistance +
        (isWindowMode ? 0 : Math.max(0, viewH - finalPin - heights[heights.length - 1]));

      let layoutShifted = commitCached("topPad", topPad, (v) => {
        track.style.paddingTop = `${v}px`;
      });
      layoutShifted =
        commitCached("tailPad", tailPad, (v) => {
          spacer.style.height = `${v}px`;
        }) || layoutShifted;

      let flowY = track.getBoundingClientRect().top - viewTop + getScrollY() + topPad;
      snapTargets = heights.map((h, i) => {
        const y = flowY - pinStart - i * stepOffset;
        flowY += h + cfg.itemDistance;
        return y;
      });
      snapRadius = Math.max(40, (heights[0] + cfg.itemDistance - stepOffset) / 2);

      const buryDepths = new Array<number>(slotNodes.length).fill(0);
      let topCover = 0;
      for (let j = 1; j < slotNodes.length; j++) {
        const prevPin = viewTop + pinStart + (j - 1) * stepOffset;
        const enterStart = prevPin + heights[j - 1];
        const travelSpan = Math.max(1, enterStart - prevPin - stepOffset);
        const progress = Math.min(1, Math.max(0, (enterStart - rectsTop[j]) / travelSpan));
        for (let i = 0; i < j; i++) buryDepths[i] += progress;
        topCover = progress;
      }

      const dimStep = Math.min(Math.max(cfg.dimAmount, 0), 1);
      slotNodes.forEach((slot, i) => {
        const card = slot.firstElementChild as HTMLElement | null;
        if (!card) return;
        const d = buryDepths[i];
        const lean = Math.min(d, 1);
        const scale = Math.max(Math.min(cfg.baseScale, 1), 1 - d * cfg.itemScale);
        const tilt = -lean * cfg.tiltAmount;
        const rot = lean * cfg.rotationAmount * (i % 2 ? -1 : 1);
        const blur = d * cfg.blurAmount;
        const veil = 1 - Math.pow(1 - dimStep, d);
        const transformStr =
          d < 0.0005
            ? ""
            : `perspective(1200px) rotateX(${tilt.toFixed(2)}deg) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

        commitCached(`tf-${i}`, transformStr, (val) => {
          card.style.transform = val;
        });
        commitCached(`fl-${i}`, blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : "", (val) => {
          card.style.filter = val;
        });
        commitCached(`dm-${i}`, veil.toFixed(3), (val) => {
          card.style.setProperty("--stack-dim", val);
        });
      });

      const completed = slotNodes.length > 1 && topCover >= 0.999;
      if (completed !== stackFinished) {
        stackFinished = completed;
        if (completed) cfg.onStackComplete?.();
      }

      if (layoutShifted) requestFrame();
    };

    const requestFrame = () => {
      if (!layoutRaf) layoutRaf = requestAnimationFrame(syncFrame);
    };

    const tickGlide = (now: number) => {
      const dt = Math.min(0.05, (now - lastStamp) / 1000);
      lastStamp = now;
      if (Math.abs(getScrollY() - lastWrittenY) > 2) {
        isGliding = false;
        glideRaf = 0;
        queueSnap();
        return;
      }
      currY += (destY - currY) * (1 - Math.pow(0.9, dt * 60));
      if (Math.abs(destY - currY) < 0.5) currY = destY;
      setScrollY(currY);
      if (currY === destY) {
        isGliding = false;
        glideRaf = 0;
        queueSnap();
        return;
      }
      glideRaf = requestAnimationFrame(tickGlide);
    };

    const startGlide = (targetY: number) => {
      destY = Math.min(Math.max(targetY, 0), getMaxScrollY());
      if (reducedMotion.matches) {
        setScrollY(destY);
        return;
      }
      if (isGliding) return;
      isGliding = true;
      currY = getScrollY();
      lastWrittenY = currY;
      lastStamp = performance.now();
      glideRaf = requestAnimationFrame(tickGlide);
    };

    const runSnap = () => {
      snapTimeout = 0;
      if (!configRef.current?.snap || isGliding || isPointerDown || !snapTargets.length) return;
      const yNow = getScrollY();
      const nearest = snapTargets.reduce((best, pt) =>
        Math.abs(pt - yNow) < Math.abs(best - yNow) ? pt : best
      );
      const diff = Math.abs(nearest - yNow);
      if (diff > 1 && diff < snapRadius) startGlide(nearest);
    };

    const queueSnap = () => {
      window.clearTimeout(snapTimeout);
      snapTimeout = window.setTimeout(runSnap, 140);
    };

    const onScroll = () => {
      requestFrame();
      if (!isGliding) queueSnap();
    };

    const onWheel = (raw: Event) => {
      const e = raw as WheelEvent;
      if (!configRef.current?.smoothScroll || reducedMotion.matches || e.defaultPrevented || e.ctrlKey)
        return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const pageSpan = isWindowMode ? window.innerHeight : root.clientHeight;
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? pageSpan : 1);
      if (!dy || hasScrollableAncestor(e.target as Element | null, isWindowMode ? document.body : root, dy))
        return;
      const originY = isGliding ? destY : getScrollY();
      if ((dy < 0 && originY <= 0) || (dy > 0 && originY >= getMaxScrollY() - 0.5)) return;
      e.preventDefault();
      window.clearTimeout(snapTimeout);
      startGlide(originY + dy);
    };

    const onPress = () => {
      isPointerDown = true;
      window.clearTimeout(snapTimeout);
    };

    const onRelease = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      queueSnap();
    };

    const ro = new ResizeObserver(requestFrame);
    ro.observe(root);
    ro.observe(track);
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    scrollTarget.addEventListener("wheel", onWheel, { passive: false });
    scrollTarget.addEventListener("pointerdown", onPress, { passive: true });
    window.addEventListener("pointerup", onRelease, { passive: true });
    window.addEventListener("pointercancel", onRelease, { passive: true });
    window.addEventListener("resize", requestFrame);

    wakeRef.current = requestFrame;
    syncFrame();

    return () => {
      cancelAnimationFrame(layoutRaf);
      cancelAnimationFrame(glideRaf);
      window.clearTimeout(snapTimeout);
      ro.disconnect();
      scrollTarget.removeEventListener("scroll", onScroll);
      scrollTarget.removeEventListener("wheel", onWheel);
      scrollTarget.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      window.removeEventListener("resize", requestFrame);
      wakeRef.current = null;
    };
  }, [useWindowScroll]);

  return (
    <div
      ref={rootRef}
      className={`relative w-full ${useWindowScroll ? "" : "h-full overflow-x-hidden overflow-y-auto"} ${className}`.trim()}
    >
      <div ref={trackRef} className={`relative ${innerClassName}`.trim()}>
        {items.map((child, idx) => {
          const spacerH = effectiveItemDistance - (items.length - idx) * effectiveStackDistance;
          return (
            <Fragment key={isValidElement(child) ? (child.key ?? idx) : idx}>
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  style={{ height: Math.max(0, spacerH), marginTop: Math.min(0, spacerH) }}
                />
              )}
              <div
                data-stack-slot=""
                className="sticky"
                style={{
                  top: `calc(${toCssLength(stackPosition)} + ${idx * effectiveStackDistance}px)`,
                  marginBottom: (items.length - 1 - idx) * effectiveStackDistance,
                  zIndex: idx + 1,
                }}
              >
                {child}
              </div>
            </Fragment>
          );
        })}
        <div ref={spacerRef} aria-hidden="true" />
      </div>
    </div>
  );
}
