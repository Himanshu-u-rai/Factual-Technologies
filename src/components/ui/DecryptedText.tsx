'use client';

import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  className?: string;
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-';

/**
 * ReactBits-inspired DecryptedText label for diagnostic badges and security markers.
 * Uses monospace tabular slots with reduced-motion bypass and full screen-reader text.
 */
export default function DecryptedText({
  text,
  speed = 38,
  maxIterations = 12,
  className = '',
}: DecryptedTextProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [rendered, setRendered] = useState(text);

  useEffect(() => {
    if (prefersReduced) return;

    let step = 0;
    const totalLength = text.length;
    const interval = window.setInterval(() => {
      step += 1;
      const revealedCount = Math.floor((step / maxIterations) * totalLength);
      let next = '';
      for (let i = 0; i < totalLength; i += 1) {
        const ch = text[i];
        if (ch === ' ' || i < revealedCount) {
          next += ch;
        } else {
          const idx = (i * 7 + step * 11) % SCRAMBLE_CHARS.length;
          next += SCRAMBLE_CHARS[idx];
        }
      }
      setRendered(next);
      if (step >= maxIterations) {
        window.clearInterval(interval);
        setRendered(text);
      }
    }, speed);

    return () => window.clearInterval(interval);
  }, [text, speed, maxIterations, prefersReduced]);

  const displayText = prefersReduced ? text : rendered;

  return (
    <span className={`relative inline-block font-mono ${className}`.trim()}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}
