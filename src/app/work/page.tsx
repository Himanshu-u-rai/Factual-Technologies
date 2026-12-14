import { Suspense } from "react";
import type { Metadata } from "next";
import WorkClient from "./WorkClient";
import JsonLd from "@/components/seo/JsonLd";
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
      <Suspense fallback={<WorkClient />}>
        <WorkContent />
      </Suspense>
    </>
  );
}
