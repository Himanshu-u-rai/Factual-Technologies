import { Suspense } from "react";
import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { getPublicSiteContent } from "@/lib/server/public-content";
import {
  buildAboutPageJsonLd,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About — Senior Engineering Pods Without Agency Handoffs",
  description:
    "Learn how Factual Technologies staffs senior systems, cloud, and AI builders directly inside client repositories with testable AI guardrails and clean production handover.",
  path: "/about",
  keywords: [
    "About Factual Technologies",
    "Embedded Senior Engineering Pods",
    "Software Consultancy Without Handoffs",
    "Kutch Gujarat Software Engineering Studio",
    "AI Evaluation and Permissions Architecture",
  ],
});

function AboutPageFallback() {
  return (
    <div className="w-full bg-white text-slate-900" aria-busy="true">
      <section className="pt-32 pb-20 sm:pt-40 sm:pb-24 border-b border-slate-200/70 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "About" },
              ]}
              className="mb-6"
            />
            <div className="space-y-4 animate-pulse">
              <div className="h-12 sm:h-16 w-5/6 rounded-xl bg-slate-100" />
              <div className="h-5 w-full max-w-2xl rounded bg-slate-100" />
              <div className="h-5 w-3/4 max-w-xl rounded bg-slate-100" />
            </div>
          </div>
          <div className="lg:col-span-5 h-64 rounded-2xl bg-slate-100 animate-pulse" />
        </div>
      </section>
      <section className="py-16 sm:py-24 bg-slate-50/40 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
          <div className="h-44 rounded-xl bg-white border border-slate-200/80" />
          <div className="h-44 rounded-xl bg-white border border-slate-200/80" />
          <div className="h-44 rounded-xl bg-white border border-slate-200/80" />
          <div className="h-44 rounded-xl bg-white border border-slate-200/80" />
        </div>
      </section>
    </div>
  );
}

async function AboutContent() {
  const content = await getPublicSiteContent();
  return (
    <SiteContentProvider content={content}>
      <JsonLd
        id="ld-about-page"
        data={buildAboutPageJsonLd(content.aboutPage.teamMembers)}
      />
      <AboutClient />
    </SiteContentProvider>
  );
}

export default function AboutPage() {
  return (
    <>
      <JsonLd
        id="ld-about-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <Suspense fallback={<AboutPageFallback />}>
        <AboutContent />
      </Suspense>
    </>
  );
}
