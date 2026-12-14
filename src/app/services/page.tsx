import { Suspense } from "react";
import type { Metadata } from "next";
import ServicesClient from "./ServicesClient";
import JsonLd from "@/components/seo/JsonLd";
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
      <Suspense fallback={<ServicesClient />}>
        <ServicesContent />
      </Suspense>
    </>
  );
}
