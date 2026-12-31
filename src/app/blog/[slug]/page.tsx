import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { notFound } from "next/navigation";

export const instant = false;
import { ArrowLeft } from "lucide-react";

import MarkdownArticle from "@/components/blog/MarkdownArticle";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { FaqBand } from "@/components/ui/FaqList";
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

  const h2Headings = extractMarkdownHeadings(article.contentMarkdown).filter(
    (h) => h.level === 2
  );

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

      <div className="min-h-screen w-full overflow-x-clip bg-white text-slate-900">
        <article>
          {/* Full-Width Clean Editorial Header */}
          <header className="pt-24 pb-8 sm:pt-32 sm:pb-10">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-5">
              <Breadcrumbs
                items={[
                  { name: "Home", href: "/" },
                  { name: "Blog", href: "/blog" },
                  { name: article.title },
                ]}
              />

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-mono text-slate-500">
                <span className="font-semibold text-blue-700">{article.category}</span>
                {article.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{formatArticleDate(article.publishedAt)}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{article.readingTimeMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{article.wordCount} words</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.1] [text-wrap:balance]">
                {article.title}
              </h1>

              {article.subtitle && (
                <p className="font-sans text-base sm:text-xl leading-relaxed text-slate-600 max-w-4xl [text-wrap:pretty]">
                  {article.subtitle}
                </p>
              )}

              <div className="text-sm text-slate-600 pt-1">
                By <span className="font-medium text-slate-950">{article.authorName}</span>
                {article.authorRole && <span> · {article.authorRole}</span>}
              </div>

              {/* Wide Full-Container Cover Image */}
              <div className="pt-3">
                <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/90">
                  <Image
                    src={article.coverImage || FALLBACK_COVER}
                    alt={article.coverImageAlt || article.title}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(max-width: 1360px) 100vw, 1360px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </header>

          {/* Dark Full-Width Jump Links Row */}
          {h2Headings.length > 0 && (
            <div className="bg-slate-950 text-white border-y border-white/12">
              <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-3.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <nav
                  aria-label="Table of Contents"
                  className="inline-flex flex-nowrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm"
                >
                  <span className="font-mono text-slate-400 shrink-0">Sections</span>
                  {h2Headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className="text-slate-200 hover:text-white font-medium whitespace-nowrap shrink-0 transition-colors"
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            </div>
          )}

          {/* Full-Width Uncramped Article Reading Body */}
          <div className="py-10 sm:py-14">
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
              <MarkdownArticle markdown={article.contentMarkdown} />
            </div>
          </div>

          {/* Bottom Metadata & Extras (Below Article Only) */}
          <footer className="border-t border-slate-200 bg-slate-50/50">
            {/* Author & Tags Row */}
            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-10 sm:py-12">
              <div
                id="article-author"
                className="scroll-mt-28 flex flex-col lg:flex-row lg:items-start justify-between gap-6"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="text-xs font-mono text-slate-500">Written by</div>
                  <div className="font-display text-xl font-semibold text-slate-950">
                    {article.authorName}
                    {article.authorRole && (
                      <span className="font-sans text-sm font-normal text-slate-600 ml-2">
                        {article.authorRole}
                      </span>
                    )}
                  </div>
                  {article.authorBio && (
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {article.authorBio}
                    </p>
                  )}
                </div>

                {article.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Full-Width CRED-Style Collapsible FAQ Band (matches ld-article-faq JSON-LD) */}
            {article.faqs.length > 0 && (
              <FaqBand
                id="article-faq"
                ariaLabel="Article frequently asked questions"
                label="FAQs"
                faqs={article.faqs}
                tone="dark"
              />
            )}

            <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-12 sm:py-16 space-y-12">
              {/* Related Guides */}
              {relatedArticles.length > 0 && (
                <section className="space-y-6">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-2xl font-semibold text-slate-950 tracking-tight">
                      More Guides
                    </h2>
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900 hover:text-blue-700 shrink-0"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>All articles</span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {relatedArticles.map((other) => (
                      <article key={other.id} className="group flex flex-col justify-between min-w-0">
                        <div className="space-y-3">
                          <Link
                            href={`/blog/${other.slug}`}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="block relative w-full aspect-[16/10] overflow-hidden rounded-xl bg-slate-100 border border-slate-200/80"
                          >
                            <Image
                              src={other.coverImage || FALLBACK_COVER}
                              alt={other.coverImageAlt || other.title}
                              fill
                              loading="lazy"
                              sizes="(max-width: 768px) 100vw, 33vw"
                              className="object-cover"
                            />
                          </Link>
                          <div className="text-xs font-mono text-slate-500">
                            <span className="font-semibold text-blue-700">{other.category}</span>{" "}
                            · {other.readingTimeMinutes} min read
                          </div>
                          <h3 className="font-display text-lg font-semibold text-slate-950 leading-snug line-clamp-2">
                            <Link
                              href={`/blog/${other.slug}`}
                              className="hover:text-blue-700 transition-colors"
                            >
                              {other.title}
                            </Link>
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                            {other.excerpt}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

            </div>
          </footer>
        </article>
      </div>
    </>
  );
}
