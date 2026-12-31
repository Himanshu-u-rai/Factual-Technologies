"use client";

import React, { useId, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Search, X } from "lucide-react";
import { PiClockDuotone as Clock } from "react-icons/pi";

import Breadcrumbs from "@/components/ui/Breadcrumbs";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/FormControls";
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

export default function BlogIndexClient({ articles }: BlogIndexClientProps) {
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

  const getSafeCover = (article: BlogArticle): string => {
    const key = article.id || article.slug;
    if (failedImages[key]) return FALLBACK_COVER;
    return article.coverImage || FALLBACK_COVER;
  };

  const markFailedImage = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-slate-900">
      {/* Compact Editorial Header & Topic Filter */}
      <section className="pt-24 pb-6 sm:pt-32 sm:pb-8 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Blog" },
            ]}
            className="mb-4"
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.1]">
                Engineering Guides
              </h1>
              <p className="font-sans text-base sm:text-lg text-slate-600 leading-relaxed">
                Practical notes on architecture, databases, AI systems, cloud infrastructure, and production security.
              </p>
            </div>

            <div className="w-full lg:w-[340px] shrink-0 space-y-1.5">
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
                  className="pl-10 pr-11 rounded-xl bg-slate-50 focus:bg-white text-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div className="flex items-center justify-between px-0.5 text-xs font-mono text-slate-500">
                <span>
                  {filteredArticles.length} of {articles.length} guides
                </span>
                {selectedCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("All")}
                    className="text-blue-700 hover:text-blue-900 font-medium cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 -mx-6 px-6 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div
              role="tablist"
              aria-label="Filter articles by topic"
              id={filterGroupId}
              className="inline-flex flex-nowrap items-center gap-6"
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
                    className={`relative pb-3 pt-1 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer [touch-action:manipulation] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-t ${
                      active
                        ? "border-slate-950 text-slate-950"
                        : "border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="ml-1.5 text-xs font-mono text-slate-500 tabular-nums">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Single Clean Chronological Grid (Dark Contrast Band) */}
      <section className="py-12 sm:py-16 bg-slate-950 text-white">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          {filteredArticles.length === 0 ? (
            <div className="py-14 px-6 text-center max-w-md mx-auto rounded-2xl bg-slate-900 border border-white/12 space-y-4">
              <h2 className="font-display text-xl font-semibold text-white">
                No articles match this filter
              </h2>
              <p className="text-sm text-slate-300">
                Clear your search term or switch back to all topics.
              </p>
              <Button
                type="button"
                variant="inverted"
                size="sm"
                onClick={() => {
                  setSelectedCategory("All");
                  setQuery("");
                }}
              >
                Show all articles
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredArticles.map((article, idx) => {
                const imgKey = article.id || article.slug;
                const published = formatPublishedDate(article.publishedAt);
                return (
                  <article key={imgKey} className="group flex flex-col justify-between min-w-0">
                    <div className="space-y-4">
                      <Link
                        href={`/blog/${article.slug}`}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="block relative w-full aspect-[16/10] overflow-hidden rounded-xl bg-slate-900 border border-white/10"
                      >
                        <Image
                          src={getSafeCover(article)}
                          alt={article.coverImageAlt || article.title}
                          fill
                          loading={idx < 3 ? "eager" : "lazy"}
                          fetchPriority={idx === 0 ? "high" : undefined}
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          onError={() => markFailedImage(imgKey)}
                          className="object-cover"
                        />
                      </Link>

                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-400">
                          <span className="font-semibold text-blue-400">{article.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {article.readingTimeMinutes} min
                          </span>
                          {published && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{published}</span>
                            </>
                          )}
                        </div>

                        <h2 className="font-display text-xl font-semibold tracking-tight text-white leading-[1.3]">
                          <Link
                            href={`/blog/${article.slug}`}
                            className="hover:text-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                          >
                            {article.title}
                          </Link>
                        </h2>

                        <p className="text-sm sm:text-base text-slate-300 leading-[1.6] line-clamp-3">
                          {article.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/12 flex items-center justify-between gap-3 text-sm">
                      <span className="text-slate-400 truncate">{article.authorName}</span>
                      <Link
                        href={`/blog/${article.slug}`}
                        className="inline-flex items-center gap-1 font-medium text-white hover:text-blue-400 shrink-0"
                      >
                        <span>Read</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
