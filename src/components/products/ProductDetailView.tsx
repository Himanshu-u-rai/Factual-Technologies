'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  PiCheckCircleDuotone as CheckCircle2,
  PiClockDuotone as Clock,
  PiStackDuotone as Layers,
} from 'react-icons/pi';
import { PRODUCTS, type ProductSpec } from '@/lib/products';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';
import FaqList from '@/components/ui/FaqList';
import { ClipReveal, KineticHeading } from '@/components/motion-primitives';

export interface ProductDetailViewProps {
  product: ProductSpec;
  caseStudySlot: ReactNode;
}

/** Full-width Orbix-styled product specification view with compact mobile swipe rails. */
export default function ProductDetailView({
  product: p,
  caseStudySlot,
}: ProductDetailViewProps) {
  const inquiryHref = `/contact?product=${p.slug}#inquiry-form`;
  const siblingProducts = PRODUCTS.filter((item) => item.slug !== p.slug);

  return (
    <div className="bg-transparent text-slate-950">
      {/* Band 1: Full-Width Split Hero */}
      <section className="relative bg-[#F8FAFC]/70 text-slate-950 pt-24 pb-10 sm:pt-36 sm:pb-20 border-b border-slate-200/70 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[
              { name: 'Home', href: '/' },
              { name: 'Products', href: '/products' },
              { name: p.name },
            ]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            {/* Left Column */}
            <div className="lg:col-span-6 min-w-0">
              <ClipReveal immediate duration={0.6}>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.07] tracking-tight text-slate-950 [text-wrap:balance]">
                  {p.name}:{' '}
                  <span className="text-blue-600">{p.category}</span>
                </h1>
              </ClipReveal>

              <ClipReveal immediate delay={0.08} duration={0.58}>
                <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
                  {p.description}
                </p>
              </ClipReveal>

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Button href={inquiryHref} variant="primary" size="lg">
                  Request a {p.name} walkthrough
                </Button>
                <Button href="#workflows" variant="outline" size="lg">
                  Explore the workflows
                </Button>
              </div>

              {p.website && (
                <div className="mt-4">
                  <a
                    href={p.website}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-blue-700 underline underline-offset-4 py-1"
                  >
                    <span>Visit the official {p.name} website</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              )}

              {/* Built For Audience Panel */}
              <div className="mt-7 rounded-2xl border border-slate-200/85 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-950">Built for</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {p.audience}
                </p>
              </div>
            </div>

            {/* Right Column: Official Showcase Screenshot + Quick Anchor Strip */}
            <div className="lg:col-span-6 min-w-0">
              <figure>
                <ShowcaseImage
                  src={p.image}
                  alt={p.imageAlt}
                  ratio="16/10"
                  priority
                />
                <figcaption className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-500">
                  {p.imageCaption}
                </figcaption>
              </figure>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href="#workflows"
                  className="group rounded-2xl border border-slate-200/85 bg-white p-4 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                      <Layers className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">Core modules</p>
                      <p className="text-sm font-semibold text-slate-950 truncate">
                        {p.workflows.length} connected workflows
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0"
                    aria-hidden="true"
                  />
                </a>

                {p.demoEvidence && (
                  <a
                    href="#demo-walkthrough"
                    className="group rounded-2xl border border-slate-200/85 bg-white p-4 flex items-center justify-between gap-3 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200/80 text-slate-900 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">Walkthrough check</p>
                        <p className="text-sm font-semibold text-slate-950 truncate">
                          <time dateTime={p.demoEvidence.observedOn}>
                            2 December 2026
                          </time>
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Connected Workflows — Horizontal Swipe Snap Rail on < md */}
      <section
        id="workflows"
        aria-label={`Inside ${p.name} workflows`}
        className="bg-transparent py-12 sm:py-20 border-b border-slate-200/70 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-slate-200/80">
            <KineticHeading
              text={`Inside ${p.name}: The workflows, connected.`}
              highlight="connected."
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-950 leading-[1.12] max-w-2xl"
            />
            <span className="md:hidden text-xs font-medium text-slate-500">
              Swipe workflows →
            </span>
          </div>

          <div className="mt-6 sm:mt-8 flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {p.workflows.map((w, i) => (
              <article
                key={w.title}
                className="w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center rounded-2xl border border-slate-200/85 bg-[#F8FAFC] p-5 sm:p-7 flex flex-col justify-between gap-4 hover:border-blue-300 hover:bg-white transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      0{i + 1}
                    </span>
                    <CheckCircle2
                      className="w-4 h-4 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-950">
                    {w.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {w.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Obsidian Demo Walkthrough & Horizontal Swipe Steps */}
      {p.demoEvidence && (
        <section
          id="demo-walkthrough"
          aria-label={`${p.name} demonstration walkthrough`}
          className="relative bg-[#050814] text-white py-12 sm:py-24 overflow-x-clip"
        >
          <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] border border-white/20 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-blue-300">
                  <span>Inside the demo ·</span>
                  <time dateTime={p.demoEvidence.observedOn}>
                    2 December 2026
                  </time>
                </div>

                <KineticHeading
                  text={p.demoEvidence.title}
                  tone="dark"
                  as="h2"
                  className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.14]"
                />

                <p className="text-base leading-relaxed text-slate-200 max-w-xl [text-wrap:pretty]">
                  {p.demoEvidence.summary}
                </p>
              </div>

              <div className="lg:col-span-7 min-w-0">
                <figure>
                  <a
                    href={p.demoEvidence.image.src}
                    className="block rounded-xl border border-white/15 bg-slate-900/70 p-1.5 hover:border-blue-400/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
                    aria-label={`Open full-size ${p.name} demo screenshot`}
                  >
                    <Image
                      src={p.demoEvidence.image.src}
                      alt={p.demoEvidence.image.alt}
                      width={p.demoEvidence.image.width}
                      height={p.demoEvidence.image.height}
                      unoptimized
                      className="h-auto w-full rounded-lg"
                    />
                  </a>
                  <figcaption className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-300">
                    {p.demoEvidence.image.caption} Select the image to view it
                    full size.
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className="mt-8 sm:mt-12 flex items-center justify-between gap-4 lg:hidden">
              <span className="text-xs font-medium text-slate-300">
                Walkthrough sequence ({p.demoEvidence.steps.length} steps)
              </span>
              <span className="text-xs font-medium text-blue-300">
                Swipe steps →
              </span>
            </div>

            <ol className="mt-3 lg:mt-12 flex lg:grid overflow-x-auto lg:overflow-visible snap-x lg:snap-none snap-mandatory lg:grid-cols-3 gap-4 lg:gap-6 -mx-6 px-6 sm:-mx-10 sm:px-10 lg:mx-0 lg:px-0 pb-2 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {p.demoEvidence.steps.map((step, i) => (
                <li
                  key={step.title}
                  className="w-[86vw] max-w-[340px] lg:w-auto lg:max-w-none shrink-0 snap-center rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-6 flex flex-col gap-3"
                >
                  <span className="font-mono text-xs sm:text-sm font-semibold text-blue-400 tabular-nums">
                    Step 0{i + 1}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-white tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-200">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 sm:mt-10 rounded-2xl border border-white/15 bg-white/[0.04] p-5 sm:p-6">
              <p className="text-sm sm:text-base leading-relaxed text-slate-200 max-w-5xl">
                <strong className="text-white">
                  What this walkthrough verifies:{' '}
                </strong>
                {p.demoEvidence.verificationLimit}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Band 4: Demo Evaluation Checklist */}
      <section
        aria-label="Walkthrough evaluation checklist"
        className="bg-[#F7F8FA]/70 text-slate-950 py-12 sm:py-20 border-b border-slate-200/70 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-5">
            <KineticHeading
              text="See it with your workflow."
              highlight="your workflow."
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 leading-[1.12]"
            />
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 max-w-xl">
              A useful demo should answer how {p.name} fits your business. Bring
              anonymised examples and use this checklist to evaluate the product
              before deciding.
            </p>
            <div className="flex flex-col items-start gap-3">
              {caseStudySlot}
              {p.website && (
                <a
                  href={p.website}
                  className="inline-flex items-center gap-1.5 font-semibold text-sm text-slate-900 hover:text-blue-700 underline underline-offset-4 py-1"
                >
                  <span>Visit the {p.name} website</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>

          <ol className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {p.demoChecklist.map((item, i) => (
              <li
                key={item}
                className="rounded-2xl border border-slate-200/85 bg-white p-5 flex items-start gap-3.5"
              >
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0 mt-0.5">
                  0{i + 1}
                </span>
                <span className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                  {item}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Band 5: Questions Before a Walkthrough (FAQ) */}
      <section
        aria-label={`${p.name} frequently asked questions`}
        className="bg-transparent py-12 sm:py-20 overflow-x-clip"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <KineticHeading
              text="Questions before a walkthrough"
              highlight="walkthrough"
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 leading-[1.12]"
            />
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Straight answers about workflows, integrations, onboarding, and
              pricing scope for {p.name}.
            </p>
            <Link
              href={inquiryHref}
              className="group rounded-2xl border border-slate-200/90 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 p-4 sm:p-5 flex items-center justify-between gap-4 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-700">
                  Tailored walkthrough
                </p>
                <p className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-950 truncate">
                  Request a {p.name} walkthrough
                </p>
              </div>
              <span className="w-10 h-10 rounded-full bg-white border border-slate-200 group-hover:bg-blue-600 group-hover:border-blue-600 group-hover:text-white text-slate-700 flex items-center justify-center shrink-0 transition-colors">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          </div>

          <div className="lg:col-span-7">
            <FaqList faqs={p.faqs} surface="flat" defaultOpenFirst={false} />
          </div>
        </div>
      </section>

      {/* Band 6: Full-Width Obsidian Product Inquiry CTA */}
      <section className="bg-[#050814] text-white py-14 sm:py-24 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/10">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-white leading-[1.12] [text-wrap:balance]">
                Discuss {p.name} for your business.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-300 max-w-2xl">
                Tell us your locations, team size, current process and must-have
                workflows. Ask for a walkthrough and a quote covering setup,
                migration, training and support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href={inquiryHref}
                className="group inline-flex items-center justify-center gap-2 min-h-[48px] rounded-full bg-white hover:bg-blue-50 hover:text-blue-700 px-7 py-3 text-sm sm:text-base font-semibold text-slate-950 transition-colors"
              >
                <span>Enquire about {p.name}</span>
                <ArrowRight
                  className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center min-h-[48px] rounded-full border border-white/20 hover:bg-white/10 px-6 py-3 text-sm sm:text-base font-medium text-slate-200 transition-colors"
              >
                Explore all products
              </Link>
            </div>
          </div>

          {siblingProducts.length > 0 && (
            <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <span className="text-xs font-medium text-slate-400">
                Other products in the Factual Technologies suite
              </span>
              <div className="flex flex-wrap items-center gap-3">
                {siblingProducts.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/products/${other.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-blue-400/50 hover:bg-white/[0.08] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
                  >
                    <span>{other.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-blue-300" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
