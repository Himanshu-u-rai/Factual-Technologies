import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import JsonLd from "@/components/seo/JsonLd";
import { getPublicSiteContent } from "@/lib/server/public-content";
import { getProduct, getProductInquiryMessage } from "@/lib/products";
import {
  buildBreadcrumbJsonLd,
  buildContactPageJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact — Start an Engineering Audit or Sprint",
  description:
    "Share your technical stack, timeline, and product goals with Factual Technologies. An engineering lead reviews every note with same-day response and NDA support.",
  path: "/contact",
  keywords: [
    "Contact Factual Technologies",
    "Hire Senior AI Engineers",
    "Software Architecture Discovery Call",
    "Software Engineering Studio Kutch Gujarat",
  ],
});

export default async function ContactPage({searchParams}: {searchParams: Promise<{product?: string | string[]}>}) {
  const content = await getPublicSiteContent();
  const query = await searchParams;
  const slug = typeof query.product === 'string' ? query.product : '';
  const product = getProduct(slug);
  return (
    <>
      <JsonLd
        id="ld-contact-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />
      <JsonLd id="ld-contact-page" data={buildContactPageJsonLd()} />
      <JsonLd id="ld-contact-faq" data={buildFaqJsonLd(content.contactPage.faqs)} />
      <ContactClient key={product?.slug || 'general'} productName={product?.name} initialMessage={getProductInquiryMessage(slug)} />
    </>
  );
}
