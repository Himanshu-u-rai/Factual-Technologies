'use client';

import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface ShapeGridProps {
  cellSize?: number;
  lineColor?: string;
  hoverFill?: string;
  hoverBorder?: string;
  shape?: 'square' | 'cross';
  interactive?: boolean;
  className?: string;
}

/** Lightweight ReactBits-inspired interactive 2D Canvas architectural grid backdrop. */
export default function ShapeGrid({
  cellSize = 46,
  lineColor = 'rgba(203, 213, 225, 0.55)',
  hoverFill = 'rgba(37, 99, 235, 0.08)',
  hoverBorder = 'rgba(37, 99, 235, 0.32)',
  shape = 'square',
  interactive = true,
  className = '',
}: ShapeGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const trailsRef = useRef<Map<string, number>>(new Map());
  const visibleRef = useRef(true);
  const prefersReduced = Boolean(useReducedMotion());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1;

      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);

      ctx.beginPath();
      for (let c = 0; c <= cols; c += 1) {
        const x = c * cellSize + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let r = 0; r <= rows; r += 1) {
        const y = r * cellSize + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      if (shape === 'cross') {
        ctx.strokeStyle = lineColor;
        ctx.beginPath();
        for (let c = 0; c <= cols; c += 1) {
          for (let r = 0; r <= rows; r += 1) {
            const cx = c * cellSize + 0.5;
            const cy = r * cellSize + 0.5;
            ctx.moveTo(cx - 3, cy);
            ctx.lineTo(cx + 3, cy);
            ctx.moveTo(cx, cy - 3);
            ctx.lineTo(cx, cy + 3);
          }
        }
        ctx.stroke();
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawStatic();
    };

    const renderFrame = () => {
      if (!visibleRef.current) {
        rafId = null;
        return;
      }

      drawStatic();

      if (pointerRef.current.active && interactive && !prefersReduced) {
        const col = Math.floor(pointerRef.current.x / cellSize);
        const row = Math.floor(pointerRef.current.y / cellSize);
        if (col >= 0 && row >= 0) {
          trailsRef.current.set(`${col}:${row}`, 1);
        }
      }

      let hasActiveTrails = false;
      for (const [key, alpha] of trailsRef.current.entries()) {
        const nextAlpha = alpha * 0.92;
        if (nextAlpha < 0.02) {
          trailsRef.current.delete(key);
          continue;
        }
        trailsRef.current.set(key, nextAlpha);
        hasActiveTrails = true;

        const [cStr, rStr] = key.split(':');
        const x = Number(cStr) * cellSize;
        const y = Number(rStr) * cellSize;

        ctx.save();
        ctx.globalAlpha = nextAlpha;
        ctx.fillStyle = hoverFill;
        ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        ctx.strokeStyle = hoverBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cellSize, cellSize);
        ctx.restore();
      }

      if (hasActiveTrails || pointerRef.current.active) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const kick = () => {
      if (rafId === null && visibleRef.current && interactive && !prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      pointerRef.current = { x, y, active: inside };
      if (inside) kick();
    };

    if (!interactive || prefersReduced) {
      trailsRef.current.clear();
      pointerRef.current = { x: -9999, y: -9999, active: false };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
        if (visibleRef.current) drawStatic();
      },
      { threshold: 0.01 }
    );

    observer.observe(canvas);
    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (interactive && !prefersReduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [cellSize, lineColor, hoverFill, hoverBorder, shape, interactive, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`.trim()}
    />
  );
}
