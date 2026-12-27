import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  PiBookOpenTextDuotone as BookOpen,
  PiScalesDuotone as Scale,
} from "react-icons/pi";
import MarkdownArticle from "@/components/blog/MarkdownArticle";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { extractMarkdownHeadings } from "@/lib/articles-shared";
import { getPublicSiteContent } from "@/lib/server/public-content";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Website usage terms, acceptable use boundaries, intellectual property ownership, and governing law for Factual Technologies.",
  path: "/terms",
  keywords: [
    "Factual Technologies Terms of Service",
    "Terms and Conditions India",
    "Software Engineering Terms",
  ],
});

function TermsPageFallback() {
  return (
    <div className="w-full overflow-x-clip bg-transparent text-slate-900" aria-busy="true">
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-4">
          <div className="h-4 w-36 rounded bg-slate-100 animate-pulse" />
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950">
            Terms of Service
          </h1>
          <div className="h-5 w-2/3 max-w-xl rounded bg-slate-100 animate-pulse" />
        </div>
      </section>
      <section className="py-12 sm:py-16 bg-[#F8FAFC]/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 animate-pulse">
          <div className="hidden lg:block lg:col-span-4 xl:col-span-3 h-72 rounded-2xl bg-white border border-slate-200/80" />
          <div className="lg:col-span-8 xl:col-span-9 h-96 rounded-2xl bg-white border border-slate-200/80" />
        </div>
      </section>
    </div>
  );
}

async function TermsContent() {
  const { legal } = await getPublicSiteContent();
  const termsHeadings = extractMarkdownHeadings(legal.termsMarkdown);

  return (
    <div className="w-full overflow-x-clip bg-transparent text-slate-900">
      {/* 1. FULL-WIDTH HEADER */}
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-14 border-b border-slate-200/80 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[{ name: "Home", href: "/" }, { name: "Terms of Service" }]}
            className="mb-5"
          />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs sm:text-sm font-mono font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200/80">
                  Version {legal.policyVersion}
                </span>
                <span className="text-xs sm:text-sm font-mono text-slate-600">
                  Last updated: {legal.lastUpdated}
                </span>
                <span className="text-xs sm:text-sm font-mono text-slate-600">
                  Jurisdiction: {legal.jurisdiction}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.08] [text-wrap:balance]">
                Terms of Service
              </h1>

              <p className="font-sans text-base lg:text-lg text-slate-600 leading-relaxed max-w-[65ch] [text-wrap:pretty]">
                Terms governing access to {legal.entityName}&apos;s public website, product walkthrough portals, and engineering inquiry intake.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/privacy"
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center transition-colors"
              >
                Read Privacy Notice
              </Link>
              <Link
                href="/contact"
                className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-300 bg-white text-slate-900 hover:bg-slate-50 text-sm font-semibold inline-flex items-center transition-colors"
              >
                Contact Legal / Engineering
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FULL-WIDTH SPLIT GRID: STICKY OUTLINE SIDEBAR + LEGAL PROSE */}
      <section className="py-10 sm:py-16 bg-[#F8FAFC]/70 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          {/* Mobile Quick Outline Jump Bar */}
          {termsHeadings.length > 0 && (
            <div className="lg:hidden mb-6 -mx-6 px-6 sm:-mx-10 sm:px-10 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <nav aria-label="Terms sections" className="inline-flex flex-nowrap gap-2 pb-1">
                {termsHeadings
                  .filter((h) => h.level === 2)
                  .map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className="min-h-[40px] inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-800 whitespace-nowrap shrink-0"
                    >
                      {h.text}
                    </a>
                  ))}
              </nav>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-start">
            {/* Sticky Left Outline Sidebar on lg+ */}
            <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 space-y-5">
              <div className="rounded-2xl bg-[#050814] text-white p-6 space-y-3.5">
                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-blue-300">
                  <Scale className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Governing Terms</span>
                </div>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  Published by {legal.entityName} ({legal.jurisdiction}). Commercial client deliverables remain governed by signed SOWs and Master Services Agreements.
                </p>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Version {legal.policyVersion}</span>
                  <span>Updated {legal.lastUpdated}</span>
                </div>
              </div>

              {termsHeadings.length > 0 && (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono tracking-[0.01em] text-slate-600 font-medium">
                    <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <span>Terms Outline</span>
                  </div>
                  <nav aria-label="Terms of Service Outline" className="space-y-1">
                    {termsHeadings.map((h) => (
                      <a
                        key={h.id}
                        href={`#${h.id}`}
                        className={`block rounded-lg px-2.5 py-2 text-sm sm:text-[15px] transition-colors hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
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

            {/* Right Readable Legal Prose Column */}
            <div className="lg:col-span-8 xl:col-span-9 min-w-0">
              <div className="rounded-2xl bg-white border border-slate-200/90 p-6 sm:p-10">
                <div className="max-w-[78ch]">
                  <MarkdownArticle markdown={legal.termsMarkdown} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function TermsPage() {
  return (
    <>
      <JsonLd
        id="ld-terms-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Terms of Service", path: "/terms" },
        ])}
      />
      <Suspense fallback={<TermsPageFallback />}>
        <TermsContent />
      </Suspense>
    </>
  );
}
