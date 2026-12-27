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
    <div className="w-full bg-transparent text-slate-900 overflow-x-clip" aria-busy="true">
      <section className="pt-24 pb-12 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24 border-b border-slate-200/70 bg-[#F8FAFC]/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "About" },
              ]}
              className="mb-6"
            />
            <div className="space-y-4 animate-pulse">
              <div className="h-12 sm:h-16 w-5/6 max-w-3xl rounded-xl bg-slate-200/70" />
              <div className="h-5 w-full max-w-2xl rounded bg-slate-200/60" />
              <div className="h-5 w-3/4 max-w-xl rounded bg-slate-200/60" />
            </div>
          </div>
          <div className="lg:col-span-5 aspect-[16/10] rounded-[24px] bg-slate-200/70 animate-pulse" />
        </div>
      </section>
      <section className="py-12 sm:py-20 bg-[#050814]">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          <div className="h-56 rounded-[24px] bg-white/[0.05] border border-white/10" />
          <div className="h-56 rounded-[24px] bg-white/[0.05] border border-white/10" />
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
