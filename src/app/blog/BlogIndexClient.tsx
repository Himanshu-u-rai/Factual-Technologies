"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import {
  PiBookOpenTextDuotone as BookOpen,
  PiClockDuotone as Clock,
} from "react-icons/pi";

import CTABanner from "@/components/layout/CTABanner";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
import { EASE_ARCHITECTURAL } from "@/components/motion-primitives";
import { ARTICLE_CATEGORIES, BlogArticle } from "@/lib/articles-shared";

interface BlogIndexClientProps {
  articles: BlogArticle[];
}

const FALLBACK_COVER = "/blog/enterprise-rag-2027.jpg";

function formatPublishedDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

function getDesktopGridCols(count: number): string {
  if (count <= 2) return "md:grid-cols-2";
  return "md:grid-cols-2 lg:grid-cols-3";
}

export default function BlogIndexClient({ articles }: BlogIndexClientProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const filterGroupId = useId();
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [query, setQuery] = useState<string>("");
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: articles.length };
    for (const art of articles) {
      counts[art.category] = (counts[art.category] ?? 0) + 1;
    }
    return counts;
  }, [articles]);

  const categories = useMemo(
    () => [
      "All",
      ...ARTICLE_CATEGORIES.filter(
        (cat) => (categoryCounts[cat] ?? 0) > 0 || selectedCategory === cat
      ),
    ],
    [categoryCounts, selectedCategory]
  );

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((art) => {
      if (selectedCategory !== "All" && art.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q)) ||
        art.authorName.toLowerCase().includes(q)
      );
    });
  }, [articles, selectedCategory, query]);

  const leadArticle =
    filteredArticles.find((a) => a.featured) || filteredArticles[0];
  const restArticles = useMemo(
    () =>
      leadArticle
        ? filteredArticles.filter((a) => a.id !== leadArticle.id)
        : [],
    [filteredArticles, leadArticle]
  );

  const isGroupedMode =
    selectedCategory === "All" && query.trim().length === 0;

  const groupedShelves = useMemo(() => {
    if (!isGroupedMode) return [];
    const seen = new Set<string>();
    const shelves: Array<{ category: string; items: BlogArticle[] }> = [];

    for (const cat of ARTICLE_CATEGORIES) {
      const items = restArticles.filter((a) => a.category === cat);
      if (items.length > 0) {
        seen.add(cat);
        shelves.push({ category: cat, items });
      }
    }

    const otherItems = restArticles.filter((a) => !seen.has(a.category));
    if (otherItems.length > 0) {
      shelves.push({ category: "Additional Guides", items: otherItems });
    }
    return shelves;
  }, [isGroupedMode, restArticles]);

  const getSafeCover = (article: BlogArticle): string => {
    const key = article.id || article.slug;
    if (failedImages[key]) return FALLBACK_COVER;
    return article.coverImage || FALLBACK_COVER;
  };

  const markFailedImage = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const renderArticleCard = (article: BlogArticle) => {
    const imgKey = article.id || article.slug;
    return (
      <article
        key={imgKey}
        className="w-[78vw] max-w-[304px] md:w-auto md:max-w-none shrink-0 snap-start group rounded-2xl border border-slate-200/90 bg-white overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-blue-300"
      >
        <div className="min-w-0">
          <Link
            href={`/blog/${article.slug}`}
            tabIndex={-1}
            aria-hidden="true"
            className="block w-full relative aspect-[16/10] shrink-0 overflow-hidden bg-slate-950 border-b border-slate-200/70"
          >
            <Image
              src={getSafeCover(article)}
              alt={article.coverImageAlt || article.title}
              fill
              loading="eager"
              sizes="(max-width: 768px) 80vw, (max-width: 1280px) 33vw, 25vw"
              onError={() => markFailedImage(imgKey)}
              className="object-cover"
            />
          </Link>

          <div className="p-5 sm:p-6 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-600">
              <span className="font-semibold text-blue-700 truncate">
                {article.category}
              </span>
              <span className="shrink-0 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {article.readingTimeMinutes} min
              </span>
            </div>

            <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-950 leading-[1.28] line-clamp-3 scroll-mt-28">
              <Link
                href={`/blog/${article.slug}`}
                className="block hover:text-blue-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                {article.title}
              </Link>
            </h3>

            <p className="text-sm sm:text-base text-slate-600 leading-[1.6] line-clamp-3">
              {article.excerpt}
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-medium text-slate-600 truncate">
            {article.authorName}
          </span>
          <Link
            href={`/blog/${article.slug}`}
            className="min-h-[36px] inline-flex items-center gap-1 font-semibold text-slate-950 hover:text-blue-600 shrink-0"
          >
            <span>Read guide</span>
            <ArrowRight
              className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-transparent text-slate-900">
      {/* 1. FULL-WIDTH HERO HEADER + FILTER BAR */}
      <section className="pt-24 pb-8 sm:pt-32 sm:pb-12 border-b border-slate-200/80 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Engineering Blog" },
            ]}
            className="mb-5"
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-10">
            <div className="space-y-3 sm:space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight text-slate-950 leading-[1.07] [text-wrap:balance]">
                Engineering Guides &amp;{" "}
                <span className="text-blue-600">Field Notes</span>
              </h1>
              <p className="font-sans text-base lg:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
                Architecture notes from production builds covering permission-scoped RAG search, zero-downtime multi-cloud migrations, offline-first systems, and security automation.
              </p>
            </div>

            <div className="w-full lg:w-[360px] shrink-0 space-y-2">
              <label htmlFor="blog-search" className="sr-only">
                Search articles
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  id="blog-search"
                  type="text"
                  inputMode="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search guides"
                  className="pl-10 pr-11 rounded-full bg-slate-50/70 focus:bg-white text-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between px-1 text-xs font-mono text-slate-500">
                <span>
                  Showing {filteredArticles.length} of {articles.length} guides
                </span>
                {selectedCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="text-blue-700 hover:text-blue-900 font-semibold cursor-pointer"
                  >
                    Reset topic
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Horizontally Scrollable Category Filter Pills */}
          <div className="mt-6 sm:mt-8 -mx-6 px-6 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              role="tablist"
              aria-label="Filter articles by engineering discipline"
              className="inline-flex flex-nowrap items-center gap-1 rounded-full bg-slate-100 p-1.5 border border-slate-200/80"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                const count = categoryCounts[cat] ?? 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative px-3.5 sm:px-4 py-2 min-h-[40px] rounded-full text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      active
                        ? "text-white"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={
                          prefersReduced
                            ? undefined
                            : `blog-category-pill-${filterGroupId}`
                        }
                        transition={{
                          duration: prefersReduced ? 0 : 0.24,
                          ease: EASE_ARCHITECTURAL,
                        }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-slate-950"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1.5">
                      <span>{cat}</span>
                      <span
                        className={`text-xs font-mono ${
                          active ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {count}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. LEAD FEATURE + CATEGORY SHELVES / GRID */}
      <section className="py-8 sm:py-14 bg-[#F7F8FA]/70 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <AnimatePresence mode="wait" initial={false}>
            {filteredArticles.length === 0 ? (
              <motion.div
                key={`blog-empty-${selectedCategory}-${query}`}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.24,
                  ease: EASE_ARCHITECTURAL,
                }}
                className="py-12 px-6 text-center max-w-md mx-auto rounded-2xl bg-white border border-slate-200/90 space-y-4"
              >
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
                  <BookOpen className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-display text-xl font-semibold text-slate-950">
                  No articles match this filter
                </h2>
                <p className="text-sm text-slate-600">
                  Reset the topic filter or clear your search term to browse all published guides.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {selectedCategory !== "All" && query.trim() && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedCategory("All")}
                    >
                      Search all topics
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant={selectedCategory !== "All" && query.trim() ? "outline" : "primary"}
                    size="sm"
                    onClick={() => {
                      setSelectedCategory("All");
                      setQuery("");
                    }}
                  >
                    Show all articles
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`blog-feed-${selectedCategory}-${query.trim().toLowerCase()}`}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReduced ? 0 : 0.24,
                  ease: EASE_ARCHITECTURAL,
                }}
                className="space-y-10 sm:space-y-14"
              >
                {/* Featured Lead Article Split Card */}
                {leadArticle && (
                  <article className="group rounded-2xl border border-slate-900 bg-[#050814] text-white overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-colors duration-300 hover:border-slate-700">
                    <Link
                      href={`/blog/${leadArticle.slug}`}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="lg:col-span-7 block w-full relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] lg:h-full overflow-hidden bg-slate-900"
                    >
                      <Image
                        src={getSafeCover(leadArticle)}
                        alt={leadArticle.coverImageAlt || leadArticle.title}
                        fill
                        loading="eager"
                        fetchPriority="high"
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        onError={() =>
                          markFailedImage(leadArticle.id || leadArticle.slug)
                        }
                        className="object-cover"
                      />
                    </Link>

                    <div className="lg:col-span-5 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm font-mono text-slate-300">
                          <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-400/25 text-blue-300 font-semibold">
                            {leadArticle.category}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {leadArticle.readingTimeMinutes} min read
                          </span>
                          {leadArticle.publishedAt && (
                            <span>
                              {formatPublishedDate(leadArticle.publishedAt)}
                            </span>
                          )}
                        </div>

                        <h2 className="font-display text-2xl sm:text-3xl lg:text-[32px] font-semibold text-white tracking-tight leading-[1.15] scroll-mt-28">
                          <Link
                            href={`/blog/${leadArticle.slug}`}
                            className="block hover:text-blue-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
                          >
                            {leadArticle.title}
                          </Link>
                        </h2>

                        <p className="text-sm sm:text-base text-slate-200 leading-[1.6] line-clamp-3">
                          {leadArticle.excerpt}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                        <div className="text-xs sm:text-sm">
                          <div className="font-semibold text-white">
                            {leadArticle.authorName}
                          </div>
                          {leadArticle.authorRole && (
                            <div className="text-slate-300 mt-0.5">
                              {leadArticle.authorRole}
                            </div>
                          )}
                        </div>

                        <Link
                          href={`/blog/${leadArticle.slug}`}
                          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 text-sm font-semibold transition-colors shrink-0"
                        >
                          <span>Read featured guide</span>
                          <ArrowUpRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                )}

                {/* Category-Grouped Shelves on Mobile (< md swipe strip) & Full-Width Grid on Desktop */}
                {isGroupedMode && groupedShelves.length > 0 && (
                  <div className="space-y-8 sm:space-y-12">
                    {groupedShelves.map(({ category, items }) => (
                      <div key={category} className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-baseline gap-2.5">
                            <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 tracking-tight">
                              {category}
                            </h2>
                            <span className="text-xs font-mono text-slate-500">
                              ({items.length})
                            </span>
                          </div>

                          {ARTICLE_CATEGORIES.includes(
                            category as (typeof ARTICLE_CATEGORIES)[number]
                          ) && (
                            <button
                              type="button"
                              onClick={() => setSelectedCategory(category)}
                              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Filter topic</span>
                              <ArrowRight
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>

                        <div
                          className={`flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory ${getDesktopGridCols(
                            items.length
                          )} gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
                        >
                          {items.map(renderArticleCard)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Filtered or Searched Articles Grid (Swipe Strip < md, 4-col Desktop Grid) */}
                {!isGroupedMode && restArticles.length > 0 && (
                  <div
                    className={`flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory ${getDesktopGridCols(
                      restArticles.length
                    )} gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
                  >
                    {restArticles.map(renderArticleCard)}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <CTABanner
        title="Working on a complex software, cloud, or AI build?"
        subtitle="Discuss your roadmap directly with the senior engineers shipping these architectures."
        buttonText="Schedule technical discovery"
        buttonHref="/contact"
      />
    </div>
  );
}
