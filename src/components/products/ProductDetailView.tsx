'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PRODUCTS, type ProductSpec } from '@/lib/products';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import { FaqBand } from '@/components/ui/FaqList';

export interface ProductDetailViewProps {
  product: ProductSpec;
  caseStudySlot: ReactNode;
}

/**
 * Bold, uncluttered product detail page: dark hero with crisp unframed UI screenshot,
 * open numbered workflow rows, dark demo walkthrough, checklist, light CRED FAQ, and
 * clean product inquiry band.
 */
export default function ProductDetailView({
  product: p,
  caseStudySlot,
}: ProductDetailViewProps) {
  const inquiryHref = `/contact?product=${p.slug}#inquiry-form`;
  const siblingProducts = PRODUCTS.filter((item) => item.slug !== p.slug);

  return (
    <div className="min-h-screen w-full bg-white text-slate-950 overflow-x-clip">
      {/* 1. Bold Light Hero */}
      <section className="pt-28 pb-12 sm:pt-36 sm:pb-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Products', href: '/products' },
              { name: p.name },
            ]}
          />

          <div className="space-y-4 max-w-5xl">
            <p className="text-xs sm:text-sm font-mono text-blue-700">{p.category}</p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[84px] font-semibold tracking-tight text-slate-950 leading-[0.98] [text-wrap:balance]">
              {p.name}
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-3xl [text-wrap:pretty]">
              {p.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button href={inquiryHref} variant="primary" size="lg">
              Request a {p.name} walkthrough
            </Button>
            <a
              href="#workflows"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 border-b border-slate-300 hover:border-slate-950 pb-1 transition-colors"
            >
              Explore workflows
            </a>
            {p.website && (
              <a
                href={p.website}
                className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-950 transition-colors"
              >
                <span>Official site</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>

          <figure className="pt-4 space-y-3">
            <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80">
              <Image
                src={p.image}
                alt={p.imageAlt}
                fill
                priority
                sizes="(max-width: 1360px) 100vw, 1360px"
                className="object-cover"
              />
            </div>
            <figcaption className="text-xs sm:text-sm text-slate-500">{p.imageCaption}</figcaption>
          </figure>

          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
            <span className="md:col-span-3 text-xs font-mono text-slate-500">Built for</span>
            <p className="md:col-span-9 text-base sm:text-lg text-slate-700 leading-relaxed">
              {p.audience}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Connected Workflows (Dark Open Rows, Zero Cards) */}
      <section
        id="workflows"
        aria-label={`Inside ${p.name} workflows`}
        className="bg-slate-950 text-white py-14 sm:py-24 scroll-mt-20"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">
            Connected workflows
          </h2>

          <div className="divide-y divide-white/12 border-y border-white/12">
            {p.workflows.map((w, i) => (
              <div
                key={w.title}
                className="py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
              >
                <span className="md:col-span-1 font-mono text-xs text-blue-400 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="md:col-span-4 font-display text-2xl font-semibold tracking-tight text-white">
                  {w.title}
                </h3>
                <p className="md:col-span-7 text-base sm:text-lg text-slate-300 leading-relaxed">
                  {w.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. White Demo Walkthrough */}
      {p.demoEvidence && (
        <section
          id="demo-walkthrough"
          aria-label={`${p.name} demonstration walkthrough`}
          className="bg-white text-slate-950 py-14 sm:py-24 scroll-mt-20"
        >
          <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-12">
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs font-mono text-blue-700">
                Demo walkthrough · <time dateTime={p.demoEvidence.observedOn}>2 December 2026</time>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-950 leading-[1.08]">
                {p.demoEvidence.title}
              </h2>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                {p.demoEvidence.summary}
              </p>
            </div>

            <figure className="space-y-3">
              <a
                href={p.demoEvidence.image.src}
                className="block overflow-hidden rounded-2xl border border-slate-200/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                aria-label={`Open full-size ${p.name} demo screenshot`}
              >
                <Image
                  src={p.demoEvidence.image.src}
                  alt={p.demoEvidence.image.alt}
                  width={p.demoEvidence.image.width}
                  height={p.demoEvidence.image.height}
                  unoptimized
                  className="h-auto w-full rounded-2xl"
                />
              </a>
              <figcaption className="text-xs sm:text-sm text-slate-500">
                {p.demoEvidence.image.caption} Select the image to view full size.
              </figcaption>
            </figure>

            <ol className="divide-y divide-slate-200 border-y border-slate-200">
              {p.demoEvidence.steps.map((step, i) => (
                <li
                  key={step.title}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                >
                  <span className="md:col-span-1 font-mono text-xs text-blue-700 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="md:col-span-4 font-display text-xl font-semibold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="md:col-span-7 text-base text-slate-600 leading-relaxed">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <p className="text-sm text-slate-600 leading-relaxed max-w-4xl">
              <span className="text-slate-950 font-medium">What this walkthrough verifies: </span>
              {p.demoEvidence.verificationLimit}
            </p>
          </div>
        </section>
      )}

      {/* 4. Evaluation Checklist (Dark Open Rows) */}
      <section
        aria-label="Walkthrough evaluation checklist"
        className="bg-slate-950 text-white py-14 sm:py-24"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              See it with your workflow.
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Bring anonymised examples of your branches, GST rules, or stations and walk through each item below.
            </p>
            <div className="flex flex-col items-start gap-3">
              {caseStudySlot}
              {p.website && (
                <a
                  href={p.website}
                  className="inline-flex items-center gap-1.5 font-medium text-sm text-white hover:text-blue-400 underline underline-offset-4"
                >
                  <span>Visit the {p.name} website</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <ol className="lg:col-span-7 divide-y divide-white/12 border-y border-white/12">
            {p.demoChecklist.map((item, i) => (
              <li key={item} className="py-4 flex items-baseline gap-4 text-base text-slate-200">
                <span className="font-mono text-xs text-blue-400 tabular-nums shrink-0">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Light CRED-Style FAQ Band */}
      <FaqBand
        ariaLabel={`${p.name} frequently asked questions`}
        label="FAQs"
        title="Questions before a walkthrough"
        subtitle={`Straight answers about workflows, integrations, onboarding, and pricing scope for ${p.name}.`}
        faqs={p.faqs}
        tone="light"
        ctaLabel={`Request a ${p.name} walkthrough`}
        ctaMeta="Need product-specific scoping or demo access?"
        ctaHref={inquiryHref}
      />

      {/* 6. Product-Specific Inquiry Strip + Sibling Links */}
      <section className="bg-slate-950 text-white py-14 sm:py-20">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Discuss {p.name} for your business.
              </h2>
              <p className="text-base text-slate-400 leading-relaxed">
                Share your locations, team size, and must-have workflows to get a tailored walkthrough and rollout quote.
              </p>
            </div>
            <Link
              href={inquiryHref}
              className="group inline-flex items-center gap-2 text-lg font-medium text-white border-b border-white/30 hover:border-blue-400 hover:text-blue-400 pb-1 transition-colors shrink-0"
            >
              <span>Enquire about {p.name}</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </Link>
          </div>

          {siblingProducts.length > 0 && (
            <div className="pt-8 border-t border-white/12 flex flex-wrap items-center justify-between gap-4 text-sm">
              <span className="text-xs font-mono text-slate-500">Other products</span>
              <div className="flex flex-wrap items-center gap-6">
                {siblingProducts.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/products/${other.slug}`}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
                  >
                    <span>{other.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ))}
                <Link href="/products" className="text-slate-400 hover:text-white transition-colors">
                  All products
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
