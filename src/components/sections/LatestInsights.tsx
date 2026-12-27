"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { PiClockDuotone as Clock } from "react-icons/pi";
import Button from "@/components/ui/Button";
import type { BlogArticle } from "@/lib/articles-shared";
import { KineticHeading, Reveal } from "@/components/motion-primitives";
import {
  DEFAULT_LATEST_INSIGHTS,
  type LatestInsightsConfig,
} from "@/lib/site-defaults";

interface LatestInsightsProps {
  config?: LatestInsightsConfig;
  articles: BlogArticle[];
}

/** Homepage insights showcase pulling live published articles from PostgreSQL / SSR cache. */
export default function LatestInsights({ config, articles }: LatestInsightsProps) {
  const cfg = config ?? DEFAULT_LATEST_INSIGHTS;
  if (cfg.enabled === false || !articles.length) return null;

  const visibleArticles = articles.slice(0, cfg.maxCount || 3);

  return (
    <section
      id="insights"
      aria-label="Latest engineering articles"
      className="py-12 sm:py-26 bg-slate-50/70 text-slate-950"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8 sm:space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <KineticHeading
            text={cfg.headline}
            highlight={cfg.gradientHighlight}
            tone="light"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold tracking-tight text-slate-950 leading-[1.12]"
          />
          {cfg.subtitle && (
            <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
              {cfg.subtitle}
            </p>
          )}
        </div>

        <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 xl:gap-8 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {visibleArticles.map((article, idx) => (
            <Reveal
              key={article.id || article.slug}
              delay={idx * 0.06}
              y={18}
              className="w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-center"
            >
              <Link
                href={`/blog/${article.slug}`}
                className="group h-full flex flex-col rounded-[22px] bg-white border border-slate-200/80 hover:border-slate-300 overflow-hidden shadow-[0_8px_28px_-18px_rgba(15,23,42,0.12)] hover:shadow-[0_14px_34px_-20px_rgba(15,23,42,0.18)] transition-[border-color,box-shadow] duration-200"
              >
                <div className="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden">
                  <Image
                    src={article.coverImage}
                    alt={article.coverImageAlt || article.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 85vw, 33vw"
                    className="object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-slate-950 text-xs font-semibold">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-950/85 text-white text-xs font-mono backdrop-blur-xs">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {article.readingTimeMinutes} min
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 line-clamp-2 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-sm font-semibold text-slate-900 pt-2.5 border-t border-slate-100">
                    <span>Read engineering guide</span>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform] duration-200"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="flex justify-center pt-1">
          <Button
            href="/blog"
            variant="primary"
            size="md"
            icon={
              <ArrowUpRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            }
          >
            {cfg.ctaText || "View all articles"}
          </Button>
        </div>
      </div>
    </section>
  );
}
