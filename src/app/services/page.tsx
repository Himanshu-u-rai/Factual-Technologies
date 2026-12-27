import { Suspense } from "react";
import type { Metadata } from "next";
import ServicesClient from "./ServicesClient";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { getPublicSiteContent } from "@/lib/server/public-content";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildServicesCatalogJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Website, Custom Software & SaaS Development Services",
  description:
    "Explore website development, custom business software, SaaS MVPs, AI automation and cloud engineering from Factual Technologies in Kutch, Gujarat, India.",
  path: "/services",
  keywords: [
    "Digital Product Engineering",
    "AI Systems and Workflow Automation",
    "Enterprise RAG Pipelines",
    "AWS GCP Multi-Cloud Infrastructure",
    "Legacy Application Modernization",
    "SOC2 Type II HIPAA Engineering",
  ],
});

function ServicesPageFallback() {
  return (
    <div className="min-h-screen bg-transparent text-slate-900" aria-busy="true">
      <section className="pt-24 pb-12 sm:pt-36 sm:pb-24 border-b border-slate-200/70 bg-[#F8FAFC]/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <Breadcrumbs
                items={[
                  { name: "Home", href: "/" },
                  { name: "Services" },
                ]}
                className="mb-6"
              />
              <div className="space-y-4 animate-pulse">
                <div className="h-12 sm:h-16 w-5/6 rounded-xl bg-slate-200/70" />
                <div className="h-5 w-full max-w-2xl rounded bg-slate-200/70" />
                <div className="h-5 w-3/4 max-w-xl rounded bg-slate-200/70" />
              </div>
            </div>
            <div className="lg:col-span-5 h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
          </div>
          <div className="mt-14 pt-10 border-t border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-8 animate-pulse">
            <div className="h-12 rounded bg-slate-200/70" />
            <div className="h-12 rounded bg-slate-200/70" />
            <div className="h-12 rounded bg-slate-200/70" />
            <div className="h-12 rounded bg-slate-200/70" />
          </div>
        </div>
      </section>
      <section className="py-16 sm:py-24 bg-transparent border-b border-slate-200/70">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
          <div className="h-72 rounded-xl bg-slate-100 border border-slate-200/80" />
          <div className="h-72 rounded-xl bg-slate-100 border border-slate-200/80" />
          <div className="h-72 rounded-xl bg-slate-100 border border-slate-200/80" />
        </div>
      </section>
    </div>
  );
}

async function ServicesContent() {
  const content = await getPublicSiteContent();
  const faqs = content.servicesPage[0]?.faqs || [];

  return (
    <SiteContentProvider content={content}>
      <JsonLd id="ld-services-catalog" data={buildServicesCatalogJsonLd(content.services)} />
      <JsonLd id="ld-services-faq" data={buildFaqJsonLd(faqs)} />
      <ServicesClient />
    </SiteContentProvider>
  );
}

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        id="ld-services-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />
      <Suspense fallback={<ServicesPageFallback />}>
        <ServicesContent />
      </Suspense>
    </>
  );
}
