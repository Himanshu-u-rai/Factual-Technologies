'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface HighlightBitSpec {
  text: string;
  occurrence?: number;
}

export type HighlightBit = string | HighlightBitSpec;

export type BlurHighlightElement =
  | 'span'
  | 'div'
  | 'p'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'blockquote';

export interface BlurHighlightProps {
  children?: React.ReactNode;
  as?: BlurHighlightElement;
  highlightedBits?: HighlightBit[];
  highlightColor?: string;
  highlightTextColor?: string | 'auto';
  highlightClassName?: string;
  className?: string;
}

interface HighlightMatch {
  start: number;
  end: number;
}

function getAutoTextColor(bgColor: string): string {
  const hex = bgColor.trim().replace('#', '');
  if (/^[0-9a-fA-F]{6}$/.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
  }
  const hslMatch = bgColor.match(/hsla?\([^,]+,\s*[^,]+,\s*(\d+(?:\.\d+)?)%/i);
  if (hslMatch) {
    const l = parseFloat(hslMatch[1]);
    return l > 58 ? '#0f172a' : '#ffffff';
  }
  const rgbaMatch = bgColor.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([0-9.]+))?\s*\)/i
  );
  if (rgbaMatch) {
    const alpha = rgbaMatch[4] !== undefined ? parseFloat(rgbaMatch[4]) : 1;
    if (alpha < 0.35) return 'inherit';
    const r = Number(rgbaMatch[1]);
    const g = Number(rgbaMatch[2]);
    const b = Number(rgbaMatch[3]);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#0f172a' : '#ffffff';
  }
  return 'inherit';
}

function findMergedRanges(
  text: string,
  specs: HighlightBit[],
  counts: Map<string, number>
): HighlightMatch[] {
  const raw: HighlightMatch[] = [];
  const lower = text.toLowerCase();

  for (const bit of specs) {
    const phrase = typeof bit === 'string' ? bit : bit.text;
    const targetOcc = typeof bit === 'string' ? undefined : bit.occurrence;
    const clean = phrase.trim();
    if (!clean) continue;

    const needle = clean.toLowerCase();
    let idx = lower.indexOf(needle);
    while (idx !== -1) {
      const nextCount = (counts.get(needle) ?? 0) + 1;
      counts.set(needle, nextCount);
      if (targetOcc === undefined || nextCount === targetOcc) {
        raw.push({ start: idx, end: idx + clean.length });
      }
      idx = lower.indexOf(needle, idx + needle.length);
    }
  }

  if (raw.length === 0) return [];
  raw.sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: HighlightMatch[] = [raw[0]];
  for (let i = 1; i < raw.length; i += 1) {
    const curr = raw[i];
    const last = merged[merged.length - 1];
    if (curr.start <= last.end) {
      last.end = Math.max(last.end, curr.end);
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

/**
 * Editorial blur-to-focus reveal wrapper that preserves nested markup and sweeps
 * high-contrast animated highlights across configured key phrases on viewport entry.
 */
export default function BlurHighlight({
  children,
  as = 'span',
  highlightedBits = [],
  highlightColor = 'rgba(37, 99, 235, 0.14)',
  highlightTextColor = 'auto',
  highlightClassName = '',
  className = '',
}: BlurHighlightProps) {
  const Tag = as;
  const hostRef = useRef<HTMLElement | null>(null);
  const prefersReduced = Boolean(useReducedMotion());
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (prefersReduced) {
      return;
    }

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      const id = window.requestAnimationFrame(() => setRevealed(true));
      return () => window.cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReduced]);

  const resolvedTextColor = useMemo(
    () =>
      highlightTextColor === 'auto'
        ? getAutoTextColor(highlightColor)
        : highlightTextColor,
    [highlightColor, highlightTextColor]
  );

  const occurrenceCounts = new Map<string, number>();

  const renderNode = (node: React.ReactNode, keyPrefix: string): React.ReactNode => {
    if (typeof node === 'string') {
      if (!highlightedBits.length) return node;
      const ranges = findMergedRanges(node, highlightedBits, occurrenceCounts);
      if (ranges.length === 0) return node;

      const out: React.ReactNode[] = [];
      let cursor = 0;

      ranges.forEach((range, rIdx) => {
        if (range.start > cursor) {
          out.push(node.slice(cursor, range.start));
        }
        const slice = node.slice(range.start, range.end);

        out.push(
          <mark
            key={`${keyPrefix}-m-${rIdx}`}
            style={{
              backgroundColor: 'transparent',
              backgroundImage: `linear-gradient(90deg, ${highlightColor} 0%, ${highlightColor} 100%)`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'left center',
              backgroundSize: revealed || prefersReduced ? '100% 92%' : '100% 24%',
              color: revealed || prefersReduced ? resolvedTextColor : 'inherit',
              transition: prefersReduced
                ? 'none'
                : 'background-size 620ms cubic-bezier(0.16, 1, 0.3, 1) 120ms, color 320ms ease 180ms',
            }}
            className={`rounded-[5px] px-1 -mx-0.5 box-decoration-clone font-medium ${highlightClassName}`.trim()}
          >
            {slice}
          </mark>
        );
        cursor = range.end;
      });

      if (cursor < node.length) {
        out.push(node.slice(cursor));
      }
      return out;
    }

    if (Array.isArray(node)) {
      return node.map((child, idx) => (
        <React.Fragment key={`${keyPrefix}-${idx}`}>
          {renderNode(child, `${keyPrefix}-${idx}`)}
        </React.Fragment>
      ));
    }

    if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
      if (node.props.children === undefined) return node;
      return React.cloneElement(node, {
        children: renderNode(node.props.children, `${keyPrefix}-el`),
      });
    }

    return node;
  };

  return (
    <Tag
      ref={hostRef as never}
      className={`block ${revealed && !prefersReduced ? 'ft-blur-highlight-revealed' : ''} ${className}`.trim()}
    >
      {renderNode(children, 'bh')}
    </Tag>
  );
}
