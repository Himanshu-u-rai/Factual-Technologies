import { Suspense } from "react";
import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import JsonLd from "@/components/seo/JsonLd";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { getPublicHomeArticles, getPublicSiteContent } from "@/lib/server/public-content";
import {
  HOME_FAQS,
  SITE_NAME,
  SITE_TAGLINE,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  absoluteTitle: true,
  title: `${SITE_NAME} — ${SITE_TAGLINE}`,
  description:
    "Factual Technologies builds business websites, custom software and SaaS applications from Kutch, Gujarat, India. Explore services, project work and development scope.",
  path: "/",
  keywords: [
    "Custom Software Engineering",
    "Enterprise AI Engineering",
    "Production RAG Search",
    "Multi-Cloud Architecture Consulting",
    "Senior Software Engineers Kutch India",
    "Full-Stack TypeScript Next.js Agency",
    "Kubernetes Terraform Cloud Migration",
    "Factual Technologies",
  ],
});

function HomePageFallback() {
  return (
    <div className="w-full bg-transparent text-slate-900" aria-busy="true">
      <section className="relative lg:min-h-[85vh] flex items-center bg-transparent border-b border-slate-200/70 overflow-hidden">
        <div className="max-w-[1360px] mx-auto w-full px-6 sm:px-10 lg:px-12 pt-28 pb-16 sm:pt-36 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center animate-pulse">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-14 sm:h-20 w-5/6 rounded-xl bg-slate-100" />
            <div className="h-14 sm:h-20 w-3/4 rounded-xl bg-slate-100" />
            <div className="h-6 w-full max-w-xl rounded bg-slate-100" />
            <div className="h-6 w-4/5 max-w-lg rounded bg-slate-100" />
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <div className="h-12 w-40 rounded-full bg-slate-200" />
              <div className="h-12 w-40 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="lg:col-span-5 h-72 lg:h-[520px] rounded-2xl bg-slate-100/70" />
        </div>
      </section>
      <section className="py-20 sm:py-28 bg-slate-50/40 border-b border-slate-200/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
          <div className="h-72 rounded-xl bg-white border border-slate-200/80" />
          <div className="h-72 rounded-xl bg-white border border-slate-200/80" />
          <div className="h-72 rounded-xl bg-white border border-slate-200/80" />
        </div>
      </section>
    </div>
  );
}

async function HomeContent() {
  const [content, latestArticles] = await Promise.all([
    getPublicSiteContent(),
    getPublicHomeArticles(6),
  ]);
  return (
    <SiteContentProvider content={content}>
      <HomeClient latestArticles={latestArticles} />
    </SiteContentProvider>
  );
}

export default function HomePage() {
  return (
    <>
      <JsonLd id="ld-home-faq" data={buildFaqJsonLd(HOME_FAQS)} />
      <Suspense fallback={<HomePageFallback />}>
        <HomeContent />
      </Suspense>
    </>
  );
}
