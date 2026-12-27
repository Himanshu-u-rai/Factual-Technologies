import { Suspense } from "react";
import type { Metadata } from "next";
import WorkClient from "./WorkClient";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { getPublicSiteContent } from "@/lib/server/public-content";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildWorkCollectionJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Selected Work & Production Case Studies",
  description:
    "Explore Factual Technologies software projects, including JewelFlows jewellery operations, SancharOne transport ERP and RestroOne restaurant POS.",
  path: "/work",
  keywords: [
    "Software Engineering Case Studies",
    "Enterprise AI Search Case Study",
    "Multi-Cloud Kafka Migration Case Study",
    "HIPAA Clinical Triage Engineering",
    "Headless Next.js Checkout Re-Platform",
    "Offline-First React Native Dispatch",
  ],
});

function WorkPageFallback() {
  return (
    <div className="min-h-screen w-full bg-transparent text-slate-900 overflow-x-clip" aria-busy="true">
      <section className="pt-24 pb-10 sm:pt-32 sm:pb-16 lg:pt-36 lg:pb-20 border-b border-slate-200/70 bg-transparent">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Work" },
            ]}
            className="mb-6"
          />
          <div className="space-y-4 animate-pulse">
            <div className="h-12 sm:h-16 w-4/5 max-w-3xl rounded-xl bg-slate-100" />
            <div className="h-5 w-full max-w-2xl rounded bg-slate-100" />
            <div className="h-5 w-2/3 max-w-xl rounded bg-slate-100" />
          </div>
        </div>
      </section>
      <section className="py-12 sm:py-20 bg-[#050814]">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-pulse">
          <div className="h-80 rounded-[24px] bg-white/[0.06] border border-white/10" />
          <div className="h-80 rounded-[24px] bg-white/[0.06] border border-white/10" />
          <div className="h-80 rounded-[24px] bg-white/[0.06] border border-white/10" />
        </div>
      </section>
    </div>
  );
}

async function WorkContent() {
  const content = await getPublicSiteContent();
  return (
    <SiteContentProvider content={content}>
      <JsonLd id="ld-work-collection" data={buildWorkCollectionJsonLd(content.projects)} />
      <WorkClient />
    </SiteContentProvider>
  );
}

export default function WorkPage() {
  return (
    <>
      <JsonLd
        id="ld-work-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
        ])}
      />
      <Suspense fallback={<WorkPageFallback />}>
        <WorkContent />
      </Suspense>
    </>
  );
}
