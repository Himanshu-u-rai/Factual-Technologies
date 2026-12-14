import { Suspense } from "react";
import type { Metadata } from "next";
import ContactClient from "./ContactClient";
import JsonLd from "@/components/seo/JsonLd";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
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

function ContactPageFallback() {
  return (
    <div className="w-full bg-white text-slate-900">
      <section className="pt-32 pb-16 sm:pt-40 sm:pb-20 border-b border-slate-200/70 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Contact" },
            ]}
            className="mb-6"
          />
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-950 leading-[1.08] [text-wrap:balance] max-w-3xl">
            Tell us what you are building
          </h1>
          <p className="mt-6 font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
            Share your technical goals, timeline, and stack. An engineering partner will reply within four business hours.
          </p>
        </div>
      </section>
      <section className="py-16 sm:py-24 bg-slate-50/40 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 animate-pulse">
            <div className="lg:col-span-5 h-96 rounded-2xl bg-slate-100" />
            <div className="lg:col-span-7 h-[520px] bg-white border-t-2 border-slate-200 p-7 sm:p-10" />
          </div>
        </div>
      </section>
    </div>
  );
}

async function ContactContent({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
  const [content, query] = await Promise.all([getPublicSiteContent(), searchParams]);
  const slug = typeof query.product === "string" ? query.product : "";
  const product = getProduct(slug);

  return (
    <SiteContentProvider content={content}>
      <JsonLd id="ld-contact-faq" data={buildFaqJsonLd(content.contactPage.faqs)} />
      <ContactClient
        key={product?.slug || "general"}
        productName={product?.name}
        initialMessage={getProductInquiryMessage(slug)}
      />
    </SiteContentProvider>
  );
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string | string[] }>;
}) {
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
      <Suspense fallback={<ContactPageFallback />}>
        <ContactContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
