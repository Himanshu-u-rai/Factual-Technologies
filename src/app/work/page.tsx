import type { Metadata } from "next";
import WorkClient from "./WorkClient";
import JsonLd from "@/components/seo/JsonLd";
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

export default async function WorkPage() {
  const content = await getPublicSiteContent();
  return (
    <>
      <JsonLd
        id="ld-work-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
        ])}
      />
      <JsonLd id="ld-work-collection" data={buildWorkCollectionJsonLd(content.projects)} />
      <WorkClient />
    </>
  );
}
