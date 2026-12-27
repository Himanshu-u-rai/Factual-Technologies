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
    <div className="w-full overflow-x-clip bg-transparent text-slate-900" aria-busy="true">
      <section className="pt-28 pb-14 sm:pt-36 sm:pb-24 bg-[#F8FAFC]/70 border-b border-slate-200/80">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: "Home", href: "/" },
              { name: "Contact" },
            ]}
            className="mb-6"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-16 items-start animate-pulse">
            <div className="lg:col-span-5 space-y-6">
              <div className="h-7 w-52 rounded-full bg-slate-200/70" />
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.07]">
                Tell us what you are building
              </h1>
              <p className="font-sans text-base sm:text-lg leading-relaxed text-slate-600 max-w-xl">
                Share your technical goals, timeline, and stack. An engineering partner will reply within four business hours.
              </p>
              <div className="h-72 rounded-2xl sm:rounded-[24px] bg-slate-900/10" />
            </div>
            <div className="lg:col-span-7 h-[640px] rounded-2xl sm:rounded-[24px] bg-white border border-slate-200/80 p-6 sm:p-10" />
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
