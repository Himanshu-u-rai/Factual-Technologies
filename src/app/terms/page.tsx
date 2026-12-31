import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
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
    <div className="w-full overflow-x-clip bg-white text-slate-950" aria-busy="true">
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-4">
          <div className="h-4 w-36 rounded bg-slate-200/70 animate-pulse" />
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-slate-950">
            Terms of Service
          </h1>
          <div className="h-5 w-2/3 max-w-xl rounded bg-slate-200/70 animate-pulse" />
        </div>
      </section>
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="h-72 rounded-xl bg-slate-100 animate-pulse" />
        </div>
      </section>
    </div>
  );
}

async function TermsContent() {
  const { legal } = await getPublicSiteContent();
  const h2Headings = extractMarkdownHeadings(legal.termsMarkdown).filter(
    (h) => h.level === 2
  );

  return (
    <div className="w-full overflow-x-clip bg-white text-slate-950">
      {/* 1. Bold Light Header */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-6">
          <Breadcrumbs
            items={[{ name: "Home", href: "/" }, { name: "Terms of Service" }]}
          />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono text-slate-500">
            <span>Version {legal.policyVersion}</span>
            <span aria-hidden="true">·</span>
            <span>Updated {legal.lastUpdated}</span>
            <span aria-hidden="true">·</span>
            <span>{legal.jurisdiction}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-7xl font-semibold tracking-tight text-slate-950 leading-[1.03] max-w-4xl [text-wrap:balance]">
            Terms of Service
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
            Terms governing access to {legal.entityName}&apos;s public website, product walkthrough portals, and engineering inquiry intake.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/privacy"
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-slate-950 text-white hover:bg-blue-700 text-sm font-semibold inline-flex items-center transition-colors"
            >
              Read Privacy Notice
            </Link>
            <Link
              href="/contact"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 border-b border-slate-300 hover:border-slate-950 pb-1 transition-colors"
            >
              Contact Legal / Engineering
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Dark Section Jump Strip */}
      {h2Headings.length > 0 && (
        <div className="bg-slate-950 text-white border-y border-white/12">
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 py-3.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <nav aria-label="Terms sections" className="inline-flex flex-nowrap items-center gap-x-6 text-xs sm:text-sm">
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

      {/* 3. Open White Legal Prose (Zero Cards) */}
      <section className="py-12 sm:py-20 bg-white text-slate-950">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <MarkdownArticle markdown={legal.termsMarkdown} />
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
