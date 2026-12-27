'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  PiCheckCircleDuotone as CheckCircle2,
  PiDiamondDuotone as Gem,
  PiForkKnifeDuotone as UtensilsCrossed,
  PiTruckDuotone as Truck,
} from 'react-icons/pi';
import type { ProductSpec } from '@/lib/products';
import { DEFAULT_DEPTH_CAROUSEL } from '@/lib/site-defaults';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';
import DepthCarousel, {
  type DepthCarouselHandle,
  type DepthCarouselItem,
} from '@/components/ui/DepthCarousel';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';
import { ClipReveal, KineticHeading } from '@/components/motion-primitives';

function lowercaseFirst(value: string): string {
  if (!value) return '';
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function getProductIcon(slug: string) {
  if (slug === 'sancharone') return Truck;
  if (slug === 'jewelflows') return Gem;
  return UtensilsCrossed;
}

export interface ProductsCatalogViewProps {
  products: ReadonlyArray<ProductSpec>;
}

/** Full-width Orbix SaaS product catalog hub with interactive DepthCarousel and comparison bento. */
export default function ProductsCatalogView({
  products,
}: ProductsCatalogViewProps) {
  const carouselRef = useRef<DepthCarouselHandle | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const showcaseItems = useMemo<DepthCarouselItem[]>(
    () =>
      products.map((p) => ({
        id: p.slug,
        image: p.image,
        alt: p.imageAlt,
        title: p.name,
        subtitle: p.category,
        href: `/products/${p.slug}`,
      })),
    [products]
  );

  const safeIdx =
    products.length > 0 ? Math.min(Math.max(activeIdx, 0), products.length - 1) : 0;
  const activeProduct = products[safeIdx] ?? products[0];

  const handleSelectProduct = (idx: number) => {
    setActiveIdx(idx);
    carouselRef.current?.goTo(idx);
  };

  return (
    <div className="bg-transparent text-slate-950">
      {/* Band 1: Full-Width Split Hero */}
      <section className="relative bg-[#F8FAFC]/70 text-slate-950 pt-24 pb-12 sm:pt-36 sm:pb-20 border-b border-slate-200/70 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Breadcrumbs
            items={[{ name: 'Home', href: '/' }, { name: 'Products' }]}
            className="mb-6"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 min-w-0">
              <ClipReveal immediate duration={0.6}>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.06] tracking-tight text-slate-950 max-w-2xl [text-wrap:balance]">
                  Software built around{' '}
                  <span className="text-blue-600">the work you do.</span>
                </h1>
              </ClipReveal>

              <ClipReveal immediate delay={0.08} duration={0.58}>
                <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl [text-wrap:pretty]">
                  Compare our transport, jewellery and restaurant products by the
                  workflows your team needs. Explore each product, then request a
                  walkthrough with your own operating requirements.
                </p>
              </ClipReveal>

              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Button href="/contact" variant="primary" size="lg">
                  Request a walkthrough
                </Button>
                <Button href="#suite-comparison" variant="outline" size="lg">
                  Compare all products
                </Button>
              </div>
            </div>

            {/* Right Column: Clean 3-Product Suite Directory Panel */}
            <div className="lg:col-span-6 min-w-0">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6">
                <div className="flex items-center justify-between gap-4 pb-3.5 border-b border-slate-200/80">
                  <span className="text-xs font-medium tracking-[0.01em] text-slate-600">
                    In-House Software Suite
                  </span>
                  <a
                    href="#suite-showcase"
                    className="text-xs font-semibold text-blue-700 hover:text-blue-800 underline underline-offset-4"
                  >
                    Interactive view ↓
                  </a>
                </div>

                <div className="divide-y divide-slate-200/75">
                  {products.map((p) => {
                    const ProductIcon = getProductIcon(p.slug);
                    return (
                      <Link
                        key={p.slug}
                        href={`/products/${p.slug}`}
                        className="group py-4 first:pt-4 last:pb-3 flex items-center justify-between gap-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/75 text-slate-900 group-hover:bg-blue-50 group-hover:border-blue-200 group-hover:text-blue-700 flex items-center justify-center shrink-0 transition-colors">
                            <ProductIcon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-lg font-semibold tracking-tight text-slate-950 group-hover:text-blue-700 transition-colors truncate">
                              {p.name}
                            </p>
                            <p className="text-xs sm:text-sm text-slate-600 truncate">
                              {p.category}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-xs font-medium text-slate-700">
                            {p.workflows.length} workflows
                          </span>
                          <ArrowUpRight
                            className="w-4 h-4 text-slate-400 group-hover:text-blue-700 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="pt-3.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    Walkthrough checks observed on{' '}
                    <time dateTime="2026-12-02" className="font-medium text-slate-700">
                      2 December 2026
                    </time>
                  </span>
                  <span className="font-medium text-slate-700">
                    3 cloud products
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Full-Width Interactive 3D Suite Showcase (DepthCarousel) */}
      <section
        id="suite-showcase"
        aria-label="Interactive software product showcase"
        className="bg-transparent py-12 sm:py-20 border-b border-slate-200/70 overflow-hidden"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 sm:pb-8 border-b border-slate-200/80">
            <KineticHeading
              text="Explore Each Platform Interface"
              highlight="Platform Interface"
              tone="light"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-slate-950 leading-[1.12] max-w-2xl"
            />

            <div
              role="group"
              aria-label="Select product preview"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-slate-100 p-1.5 border border-slate-200/80 self-start lg:self-end"
            >
              {products.map((p, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectProduct(idx)}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'bg-slate-950 text-white'
                        : 'text-slate-600 hover:text-slate-950'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Pure 3D DepthCarousel with official screenshot caption preserved below */}
            <div className="lg:col-span-7 min-w-0">
              <div className="overflow-hidden rounded-2xl bg-[#F8FAFC] border border-slate-200/80 p-3 sm:p-5">
                <div className="relative w-full overflow-hidden h-[240px] sm:h-[340px] lg:h-[420px]">
                  <DepthCarousel
                    ref={carouselRef}
                    items={showcaseItems}
                    {...DEFAULT_DEPTH_CAROUSEL}
                    cardWidth={560}
                    cardHeight={350}
                    spread={135}
                    showControls={false}
                    showIndicators={false}
                    onChange={(idx) => setActiveIdx(idx)}
                  />
                </div>
              </div>
              {activeProduct && (
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-500 max-w-2xl">
                  {activeProduct.imageCaption}
                </p>
              )}
            </div>

            {/* Right: Synced Active Product Details */}
            {activeProduct && (
              <div className="lg:col-span-5 min-w-0">
                <div key={activeProduct.slug} className="ft-product-detail-enter space-y-5">
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-blue-700">
                    {activeProduct.category}
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                    {activeProduct.name}
                  </h3>

                  <p className="text-base leading-relaxed text-slate-600">
                    {activeProduct.description}
                  </p>

                  <p className="text-sm leading-relaxed text-slate-500">
                    For {lowercaseFirst(activeProduct.audience)}
                  </p>

                  {activeProduct.workflows.length > 0 && (
                    <ul className="space-y-2.5 border-t border-slate-200/80 pt-4">
                      {activeProduct.workflows.slice(0, 4).map((wf) => (
                        <li
                          key={wf.title}
                          className="flex items-start gap-2.5 text-sm text-slate-700"
                        >
                          <CheckCircle2
                            className="w-4 h-4 text-blue-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="font-medium text-slate-800">{wf.title}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <Button
                      href={`/products/${activeProduct.slug}`}
                      variant="primary"
                      size="sm"
                      icon={
                        <ArrowRight
                          className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      }
                    >
                      Explore {activeProduct.name}
                    </Button>

                    {products.length > 1 && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => carouselRef.current?.prev()}
                          aria-label="Previous software product"
                          className="w-11 h-11 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => carouselRef.current?.next()}
                          aria-label="Next software product"
                          className="w-11 h-11 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
                    <Link
                      href={`/contact?product=${activeProduct.slug}#inquiry-form`}
                      className="text-slate-800 hover:text-blue-700 underline underline-offset-4 py-1"
                    >
                      Request a {activeProduct.name} walkthrough →
                    </Link>
                    {activeProduct.website && (
                      <a
                        href={activeProduct.website}
                        className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-950 underline underline-offset-4 py-1"
                      >
                        <span>Official {activeProduct.name} website</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Band 3: Obsidian Product Comparison Bento Cards (Horizontal Swipe Rail on < md) */}
      <section
        id="suite-comparison"
        aria-label="Compare software products side by side"
        className="relative bg-[#050814] text-white py-12 sm:py-24 overflow-x-clip"
      >
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-12">
            <KineticHeading
              text="Compare Workflows Across Every Product"
              highlight="Every Product"
              tone="dark"
              as="h2"
              className="font-display text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-tight text-white leading-[1.12] max-w-2xl"
            />
            <p className="text-base text-slate-200 max-w-xl leading-relaxed [text-wrap:pretty]">
              Review each product&apos;s connected workflows, target audience, and
              demonstration scope before choosing a walkthrough.
            </p>
          </div>

          <div className="flex md:grid overflow-x-auto md:overflow-visible snap-x md:snap-none snap-mandatory md:grid-cols-3 gap-4 md:gap-6 lg:gap-8 -mx-6 px-6 sm:-mx-10 sm:px-10 md:mx-0 md:px-0 pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {products.map((p) => (
              <article
                key={p.slug}
                className="w-[86vw] max-w-[350px] md:w-auto md:max-w-none shrink-0 snap-center rounded-2xl border border-white/15 bg-white/[0.04] overflow-hidden flex flex-col justify-between hover:border-blue-400/40 transition-colors"
              >
                <figure className="p-4 pb-0">
                  <Link
                    href={`/products/${p.slug}`}
                    className="block rounded-xl overflow-hidden border border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                  >
                    <ShowcaseImage
                      src={p.image}
                      alt={p.imageAlt}
                      ratio="16/10"
                      className="border-0 rounded-xl bg-slate-900"
                    />
                  </Link>
                  <figcaption className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {p.imageCaption}
                  </figcaption>
                </figure>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm font-semibold text-blue-400">{p.category}</p>
                    <h3 className="font-display text-2xl font-semibold tracking-tight text-white">
                      <Link
                        href={`/products/${p.slug}`}
                        className="hover:text-blue-300 transition-colors"
                      >
                        {p.name}
                      </Link>
                    </h3>
                    <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                      {p.description}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      For {lowercaseFirst(p.audience)}
                    </p>

                    <ul
                      aria-label={`${p.name} workflows`}
                      className="flex flex-wrap gap-1.5 pt-1"
                    >
                      {p.workflows.map((wf) => (
                        <li
                          key={wf.title}
                          className="px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-xs font-medium text-slate-100"
                        >
                          {wf.title}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-white/15 flex flex-col gap-3">
                    <Link
                      href={`/products/${p.slug}`}
                      className="group inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-full bg-white text-slate-950 hover:bg-blue-50 hover:text-blue-700 px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050814]"
                    >
                      <span>Explore {p.name}</span>
                      <ArrowRight
                        className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <Link
                        href={`/contact?product=${p.slug}#inquiry-form`}
                        className="text-slate-200 hover:text-white underline underline-offset-4 py-1"
                      >
                        Request walkthrough
                      </Link>
                      {p.website && (
                        <a
                          href={p.website}
                          className="inline-flex items-center gap-1 text-slate-200 hover:text-white underline underline-offset-4 py-1"
                        >
                          <span>Official site</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Band 4: Full-Width Walkthrough CTA Band */}
      <section className="bg-[#F7F8FA]/70 py-12 sm:py-20 overflow-x-clip">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <div className="rounded-2xl bg-slate-950 text-white p-6 sm:p-12 lg:p-14 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-white leading-[1.14] [text-wrap:balance]">
                Evaluate any product with your own operational workflow.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl [text-wrap:pretty]">
                Bring anonymised examples of your branches, GST rules, stock records
                or kitchen stations. Ask for a walkthrough covering setup, migration,
                training and support.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Button href="/contact" variant="inverted" size="lg">
                Request a walkthrough
              </Button>
              <Button href="/work" variant="outline-dark" size="lg">
                See case studies
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
