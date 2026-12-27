"use client";

import React, {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { DEFAULT_DRIFT_WALL, type DriftWallConfig } from "@/lib/site-defaults";

export interface DriftWallItem {
  id?: string;
  title: string;
  subtitle?: string;
  accent?: string;
  icon?: React.ComponentType<{ className?: string }>;
  image?: string;
  href?: string;
}

export interface DriftWallProps extends Partial<DriftWallConfig> {
  items?: DriftWallItem[];
  className?: string;
  style?: CSSProperties;
}

interface ColumnMetric {
  copyHeight: number;
  copies: number;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function columnSpeedMultiplier(index: number, variance: number): number {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
}

/** 3D perspective scrolling wall of tiles that decelerate and lift forward on hover. */
export default function DriftWall({
  items = [],
  columns = DEFAULT_DRIFT_WALL.columns,
  tileWidth = DEFAULT_DRIFT_WALL.tileWidth,
  tileHeight = DEFAULT_DRIFT_WALL.tileHeight,
  gap = DEFAULT_DRIFT_WALL.gap,
  radius = DEFAULT_DRIFT_WALL.radius,
  tilt = DEFAULT_DRIFT_WALL.tilt,
  turn = DEFAULT_DRIFT_WALL.turn,
  roll = DEFAULT_DRIFT_WALL.roll,
  perspective = DEFAULT_DRIFT_WALL.perspective,
  depth = DEFAULT_DRIFT_WALL.depth,
  speed = DEFAULT_DRIFT_WALL.speed,
  direction = DEFAULT_DRIFT_WALL.direction,
  variance = DEFAULT_DRIFT_WALL.variance,
  parallax = DEFAULT_DRIFT_WALL.parallax,
  pauseOnHover = DEFAULT_DRIFT_WALL.pauseOnHover,
  lift = DEFAULT_DRIFT_WALL.lift,
  fade = DEFAULT_DRIFT_WALL.fade,
  dim = DEFAULT_DRIFT_WALL.dim,
  grayscale = DEFAULT_DRIFT_WALL.grayscale,
  overlayColor = DEFAULT_DRIFT_WALL.overlayColor,
  className = "",
  style,
}: DriftWallProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rafRef = useRef<number | null>(null);
  const offsetsRef = useRef<number[]>([]);
  const velocitiesRef = useRef<number[]>([]);
  const hoveredColRef = useRef<number>(-1);
  const wallHoveredRef = useRef<boolean>(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });
  const lastTsRef = useRef<number | null>(null);

  const [containerHeight, setContainerHeight] = useState(520);
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(null);
  const [reduced, setReduced] = useState(false);

  const safeCols = Math.max(2, Math.min(8, Math.round(columns)));

  useEffect(() => {
    const sync = () => setReduced(prefersReducedMotion());
    sync();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const columnItems = useMemo<DriftWallItem[][]>(() => {
    const fallback: DriftWallItem[] = items.length ? items : [{ title: "Stack" }];
    const cols: DriftWallItem[][] = Array.from({ length: safeCols }, () => []);
    fallback.forEach((item, i) => {
      cols[i % safeCols].push(item);
    });
    return cols.map((col) => (col.length ? col : fallback.slice(0, 1)));
  }, [items, safeCols]);

  const columnMetrics = useMemo<ColumnMetric[]>(() => {
    const unit = tileHeight + gap;
    return columnItems.map((col) => {
      const copyHeight = Math.max(unit, col.length * unit);
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1);
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, containerHeight]);

  useIsomorphicLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) {
        setContainerHeight(entry.contentRect.height || 520);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const baseVelocities = useMemo<number[]>(() => {
    const dirSign = direction === "up" ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1;
      return speed * columnSpeedMultiplier(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  useEffect(() => {
    offsetsRef.current = columnMetrics.map(
      (meta, c) => meta.copyHeight * ((c * 0.37) % 1)
    );
    velocitiesRef.current = columnItems.map(() => 0);
  }, [columnMetrics, columnItems]);

  const applyStageTransform = useCallback(
    (px: number, py: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.style.transform =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth]
  );

  useEffect(() => {
    const animate = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyStageTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      for (let c = 0; c < trackRefs.current.length; c++) {
        const meta = columnMetrics[c];
        const track = trackRefs.current[c];
        if (!meta || !track) continue;

        if (!reduced) {
          const wallPaused = wallHoveredRef.current && pauseOnHover;
          const factor = wallPaused || hoveredColRef.current === c ? 0 : 1;
          const targetVel = (baseVelocities[c] ?? 0) * factor;
          const ease = 1 - Math.exp(-dt / (targetVel === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] =
            (velocitiesRef.current[c] ?? 0) +
            (targetVel - (velocitiesRef.current[c] ?? 0)) * ease;

          let next = (offsetsRef.current[c] ?? 0) + (velocitiesRef.current[c] ?? 0) * dt;
          next = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
          offsetsRef.current[c] = next;
          track.style.transform = `translate3d(0, ${-next}px, 0)`;
        } else {
          track.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lastTsRef.current = null;
    };
  }, [baseVelocities, columnMetrics, pauseOnHover, parallax, reduced, applyStageTransform]);

  const activateTile = useCallback((id: string, colIndex: number) => {
    activeIdRef.current = id;
    hoveredColRef.current = colIndex;
    setActiveId(id);
  }, []);

  const releaseTile = useCallback(() => {
    activeIdRef.current = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      if (parallax > 0 && !reduced) {
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        };
      }

      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const tile = hit?.closest?.("[data-tile-id]") as HTMLElement | null;
      if (!tile) {
        if (activeIdRef.current !== null) releaseTile();
        return;
      }

      const id = tile.dataset.tileId ?? null;
      if (!id || id === activeIdRef.current) return;
      const col = Number(tile.dataset.col);
      activateTile(id, Number.isFinite(col) ? col : -1);
    },
    [parallax, reduced, activateTile, releaseTile]
  );

  const handlePointerLeave = useCallback(() => {
    wallHoveredRef.current = false;
    pointerRef.current = { x: 0, y: 0 };
    releaseTile();
  }, [releaseTile]);

  const cssVars = useMemo<CSSProperties>(
    () =>
      ({
        "--dw-tile-w": `${tileWidth}px`,
        "--dw-tile-h": `${tileHeight}px`,
        "--dw-gap": `${gap}px`,
        "--dw-radius": `${radius}px`,
        "--dw-perspective": `${perspective}px`,
        "--dw-lift": `${lift}px`,
        "--dw-dim": dim,
        "--dw-gray": grayscale ? 1 : 0,
        "--dw-overlay": overlayColor,
        "--dw-edge": `${Math.max(0, (1 - fade) * 100).toFixed(1)}%`,
        ...style,
      }) as CSSProperties,
    [tileWidth, tileHeight, gap, radius, perspective, lift, dim, grayscale, overlayColor, fade, style]
  );

  const initialStageTransform = `translate(-50%, -50%) scale(1.18) rotateX(${tilt}deg) rotateY(${turn}deg) rotateZ(${roll}deg) translateZ(${-depth}px)`;

  const renderTile = (item: DriftWallItem, id: string, colIndex: number) => {
    const Icon = item.icon;
    const isCompact = tileHeight <= 110;

    const inner = (
      <span className="ft-drift-card">
        {item.image ? (
          <div className="ft-drift-media relative w-full h-full">
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes={`${tileWidth}px`}
              className="object-cover"
              draggable={false}
            />
          </div>
        ) : (
          <div
            className={`ft-drift-media flex flex-col justify-between bg-white ${
              isCompact ? "p-3" : "p-4"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              {Icon && (
                <div
                  className={`${
                    isCompact ? "w-8 h-8 rounded-lg" : "w-9 h-9 rounded-xl"
                  } bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0 text-slate-800`}
                  style={item.accent ? { color: item.accent } : undefined}
                >
                  <Icon className={isCompact ? "w-4 h-4" : "w-5 h-5"} />
                </div>
              )}
              {item.subtitle && (
                <span className="text-xs font-medium tracking-[0.01em] text-slate-500 pt-0.5 truncate">
                  {item.subtitle}
                </span>
              )}
            </div>
            <div className="text-sm font-semibold text-slate-900 truncate">
              {item.title}
            </div>
          </div>
        )}
        <span className="ft-drift-veil" aria-hidden="true" />
      </span>
    );

    const commonProps = {
      className: `ft-drift-tile${activeId === id ? " is-active" : ""}`,
      "data-tile-id": id,
      "data-col": colIndex,
      onFocus: () => activateTile(id, colIndex),
      onBlur: releaseTile,
    };

    if (item.href) {
      return (
        <a
          key={id}
          href={item.href}
          target="_blank"
          rel="noreferrer noopener"
          {...commonProps}
        >
          {inner}
        </a>
      );
    }

    return (
      <button key={id} type="button" aria-label={item.title} {...commonProps}>
        {inner}
      </button>
    );
  };

  return (
    <div
      ref={containerRef}
      className={["ft-drift-wall", className].filter(Boolean).join(" ")}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        wallHoveredRef.current = true;
      }}
      onPointerLeave={handlePointerLeave}
      role="group"
      aria-label="Core Technology Stack Drift Wall"
    >
      <div
        ref={stageRef}
        className="ft-drift-stage"
        style={{ transform: initialStageTransform }}
      >
        {columnItems.map((col, c) => {
          const metric = columnMetrics[c];
          const copies = Array.from({ length: metric?.copies ?? 2 });
          return (
            <div className="ft-drift-col" key={`col-${c}`}>
              <div
                className="ft-drift-track"
                ref={(el) => {
                  trackRefs.current[c] = el;
                }}
              >
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) =>
                    renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c)
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
