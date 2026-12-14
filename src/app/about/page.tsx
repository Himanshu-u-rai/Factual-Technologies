import { Suspense } from "react";
import type { Metadata } from "next";
import AboutClient from "./AboutClient";
import JsonLd from "@/components/seo/JsonLd";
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
      <Suspense fallback={<AboutClient />}>
        <AboutContent />
      </Suspense>
    </>
  );
}
