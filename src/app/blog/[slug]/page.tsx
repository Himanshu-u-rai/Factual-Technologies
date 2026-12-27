import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { notFound } from "next/navigation";

export const instant = false;
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  PiBookOpenTextDuotone as BookOpen,
  PiCalendarCheckDuotone as Calendar,
  PiClockDuotone as Clock,
} from "react-icons/pi";

import MarkdownArticle from "@/components/blog/MarkdownArticle";
import CTABanner from "@/components/layout/CTABanner";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import FaqList from "@/components/ui/FaqList";
import { extractMarkdownHeadings } from "@/lib/articles-shared";
import {
  buildBlogArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { loadArticleBySlug, loadPublishedArticles } from "@/lib/server/articles";

const FALLBACK_COVER = "/blog/enterprise-rag-2027.jpg";

function formatArticleDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const article = await loadArticleBySlug(slug);

  if (!article) {
    return buildPageMetadata({
      title: "Article Not Found",
      description: "Explore Factual Technologies engineering articles and architecture guides.",
      path: "/blog",
    });
  }

  return buildPageMetadata({
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    path: `/blog/${article.slug}`,
    keywords: [article.focusKeyword, article.category, ...article.tags].filter(Boolean),
    type: "article",
    imagePath: article.coverImage,
    publishedTime: article.publishedAt || article.createdAt,
    modifiedTime: article.updatedAt,
    authors: [article.authorName],
  });
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    loadArticleBySlug(slug),
    loadPublishedArticles(),
  ]);

  if (!article) {
    notFound();
  }

  const baseHeadings = extractMarkdownHeadings(article.contentMarkdown);
  const tocItems = [
    ...baseHeadings,
    ...(article.faqs.length > 0
      ? [{ level: 2 as const, text: "Frequently Asked Questions", id: "article-faq" }]
      : []),
    { level: 2 as const, text: `About ${article.authorName}`, id: "article-author" },
  ];

  const relatedArticles = allArticles
    .filter((other) => other.slug !== article.slug)
    .sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category))
    .slice(0, 3);

  return (
    <>
      <JsonLd
        id="ld-article-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: article.title, path: `/blog/${article.slug}` },
        ])}
      />
      <JsonLd id="ld-article-main" data={buildBlogArticleJsonLd(article)} />
      {article.faqs.length > 0 && (
        <JsonLd id="ld-article-faq" data={buildFaqJsonLd(article.faqs)} />
      )}

      <div className="min-h-screen w-full overflow-x-clip bg-transparent text-slate-900">
        <article>
          {/* 1. FULL-WIDTH SPLIT EDITORIAL HERO */}
          <header className="pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-slate-200/80 bg-transparent">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
              <Breadcrumbs
                items={[
                  { name: "Home", href: "/" },
                  { name: "Blog", href: "/blog" },
                  { name: article.title },
                ]}
                className="mb-6"
              />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
                <div className="lg:col-span-6 space-y-5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-500">
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 font-semibold">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {article.readingTimeMinutes} min read
                    </span>
                    <span>·</span>
                    <span>{article.wordCount} words</span>
                    {article.publishedAt && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {formatArticleDate(article.publishedAt)}
                        </span>
                      </>
                    )}
                  </div>

                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-medium tracking-tight text-slate-950 leading-[1.08] [text-wrap:balance]">
                    {article.title}
                  </h1>

                  {article.subtitle && (
                    <p className="font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-[65ch] [text-wrap:pretty]">
                      {article.subtitle}
                    </p>
                  )}

                  <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-slate-950 text-base">
                        {article.authorName}
                      </div>
                      {article.authorRole && (
                        <div className="text-sm text-slate-600 mt-0.5">
                          {article.authorRole}
                        </div>
                      )}
                    </div>

                    {article.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {article.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-xs font-mono px-3 py-1 rounded-full bg-slate-100 text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6 min-w-0">
                  <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-slate-950 border border-slate-200/90">
                    <Image
                      src={article.coverImage || FALLBACK_COVER}
                      alt={article.coverImageAlt || article.title}
                      fill
                      loading="eager"
                      fetchPriority="high"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* 2. ARTICLE BODY + STICKY SUMMARY/TOC SIDEBAR */}
          <div className="py-10 sm:py-16 bg-transparent border-b border-slate-200/80 overflow-x-clip">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
              {/* Mobile Quick Section Jump Bar */}
              {tocItems.length > 0 && (
                <div className="lg:hidden mb-8 -mx-6 px-6 sm:-mx-10 sm:px-10 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <nav
                    aria-label="Quick section jump"
                    className="inline-flex flex-nowrap items-center gap-2 pb-1"
                  >
                    {tocItems
                      .filter((item) => item.level === 2)
                      .map((item) => (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          className="min-h-[38px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                        >
                          {item.text}
                        </a>
                      ))}
                  </nav>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
                {/* Sticky Summary & Interactive TOC Sidebar on lg+ */}
                <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-5">
                  <div className="rounded-2xl bg-[#050814] text-white p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-mono text-blue-300">
                      <span>Executive Brief</span>
                      <span>{article.readingTimeMinutes} min · {article.wordCount} words</span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                      {article.excerpt}
                    </p>
                    <div className="pt-2">
                      <Link
                        href="/contact"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full px-4 py-2 rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 text-sm font-semibold transition-colors"
                      >
                        <span>Discuss this architecture</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {tocItems.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-mono tracking-[0.01em] text-slate-600 font-medium">
                        <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
                        <span>On This Page</span>
                      </div>
                      <nav aria-label="Table of Contents" className="space-y-1">
                        {tocItems.map((h) => (
                          <a
                            key={h.id}
                            href={`#${h.id}`}
                            className={`block rounded-lg px-2.5 py-2 text-sm sm:text-[15px] transition-colors hover:bg-white hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                              h.level === 3
                                ? "pl-5 text-slate-600"
                                : "font-medium text-slate-800"
                            }`}
                          >
                            {h.text}
                          </a>
                        ))}
                      </nav>
                    </div>
                  )}
                </aside>

                {/* Main Article Reading Column */}
                <div className="lg:col-span-8 xl:col-span-9 min-w-0">
                  <div className="max-w-[78ch]">
                    <MarkdownArticle markdown={article.contentMarkdown} />

                    {/* AEO FAQ BLOCK INSIDE ARTICLE */}
                    {article.faqs.length > 0 && (
                      <section
                        id="article-faq"
                        className="scroll-mt-28 mt-14 pt-10 border-t border-slate-200"
                      >
                        <h2 className="font-display text-2xl sm:text-3xl font-medium text-slate-950 tracking-tight mb-6">
                          Frequently Asked Questions
                        </h2>
                        <FaqList faqs={article.faqs} surface="flat" defaultOpenFirst />
                      </section>
                    )}

                    {/* AUTHOR E-E-A-T CARD */}
                    <section
                      id="article-author"
                      className="scroll-mt-28 mt-14 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 max-w-xl">
                        <div className="text-xs font-mono tracking-[0.01em] text-slate-500">
                          Written By
                        </div>
                        <h2 className="font-display text-xl font-medium text-slate-950">
                          {article.authorName}
                        </h2>
                        {article.authorRole && (
                          <div className="text-sm sm:text-base font-medium text-blue-700">
                            {article.authorRole}
                          </div>
                        )}
                        {article.authorBio && (
                          <p className="text-sm sm:text-base text-slate-600 leading-[1.6]">
                            {article.authorBio}
                          </p>
                        )}
                      </div>
                      <Link
                        href="/about"
                        className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-full border border-slate-300 bg-white text-sm font-semibold text-slate-950 hover:border-blue-600 hover:text-blue-700 transition-colors shrink-0"
                      >
                        About our engineering team
                      </Link>
                    </section>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* 3. MORE ENGINEERING GUIDES (Horizontal Swipe < md, 3-Col Full-Width Desktop) */}
        {relatedArticles.length > 0 && (
          <section className="py-12 sm:py-16 bg-[#F7F8FA]/70 border-b border-slate-200/80">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
              <div className="flex items-center justify-between gap-4 mb-6 sm:mb-8">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-slate-950 tracking-tight">
                  More Engineering Guides
                </h2>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-blue-600 shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>All articles</span>
                </Link>
              </div>

              <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {relatedArticles.map((other) => (
                  <article
                    key={other.id}
                    className="w-[80vw] max-w-[312px] md:w-auto md:max-w-none shrink-0 snap-start group rounded-2xl border border-slate-200/90 bg-white overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-blue-300"
                  >
                    <div>
                      <Link
                        href={`/blog/${other.slug}`}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="block relative w-full aspect-[16/10] shrink-0 overflow-hidden bg-slate-950 border-b border-slate-200/70"
                      >
                        <Image
                          src={other.coverImage || FALLBACK_COVER}
                          alt={other.coverImageAlt || other.title}
                          fill
                          loading="eager"
                          sizes="(max-width: 768px) 82vw, 33vw"
                          className="object-cover"
                        />
                      </Link>
                      <div className="p-5 space-y-2">
                        <div className="text-xs font-mono text-slate-500">
                          <span className="font-semibold text-blue-700">{other.category}</span> ·{" "}
                          {other.readingTimeMinutes} min read
                        </div>
                        <h3 className="font-display text-lg font-medium text-slate-950 tracking-tight leading-snug line-clamp-2">
                          <Link
                            href={`/blog/${other.slug}`}
                            className="hover:text-blue-700 transition-colors"
                          >
                            {other.title}
                          </Link>
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 line-clamp-2 leading-[1.55]">
                          {other.excerpt}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 py-3.5 border-t border-slate-100">
                      <Link
                        href={`/blog/${other.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-950 hover:text-blue-600"
                      >
                        <span>Read guide</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <CTABanner
          title="Need senior engineers working inside your repository?"
          subtitle="Tell us about your upcoming AI, cloud migration, or product build. An engineering lead replies the same day."
          buttonText="Book an architecture call"
          buttonHref="/contact"
        />
      </div>
    </>
  );
}
