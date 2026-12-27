"use client";

import React from "react";
import { KineticHeading } from "@/components/motion-primitives";
import Masonry from "@/components/ui/Masonry";
import {
  DEFAULT_DESIGN_GALLERY,
  type DesignGalleryConfig,
} from "@/lib/site-defaults";

interface DesignShowcaseProps {
  config?: DesignGalleryConfig;
}

/** Editorial product and UI gallery powered by physics-packed Masonry cards and FLIP Lightbox. */
export default function DesignShowcase({ config }: DesignShowcaseProps) {
  const cfg = config ?? DEFAULT_DESIGN_GALLERY;
  if (cfg.enabled === false || !cfg.items?.length) return null;

  const hintParts: string[] = [];
  if (cfg.lightbox) hintParts.push("Click any frame to expand");
  if (cfg.draggable) hintParts.push("Drag tiles to rearrange");

  return (
    <section
      id="design-work"
      aria-label="Explore some of our latest design work"
      className="py-12 sm:py-26 bg-transparent text-slate-950"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6 sm:space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3.5">
          <KineticHeading
            text={cfg.headline}
            highlight={cfg.gradientHighlight}
            tone="light"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
          />
          {cfg.subtitle && (
            <p className="text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              {cfg.subtitle}
            </p>
          )}
          {hintParts.length > 0 && (
            <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-500">
              {hintParts.join(" · ")}
            </p>
          )}
        </div>

        <Masonry
          items={cfg.items}
          columns={cfg.columns}
          columnWidth={cfg.columnWidth}
          gap={cfg.gap}
          radius={cfg.radius}
          animateFrom={cfg.animateFrom}
          stagger={cfg.stagger}
          duration={cfg.duration}
          bounce={cfg.bounce}
          blurToFocus={cfg.blurToFocus}
          hoverEffect={cfg.hoverEffect}
          focusOnHover={cfg.focusOnHover}
          captions={cfg.captions}
          parallax={cfg.parallax}
          lightbox={cfg.lightbox}
          draggable={cfg.draggable}
          revealOnScroll={cfg.revealOnScroll}
        />
      </div>
    </section>
  );
}
