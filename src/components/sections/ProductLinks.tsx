'use client';

import { useMemo, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { PiCheckCircleDuotone as CheckCircle2 } from 'react-icons/pi';
import { PRODUCTS } from '@/lib/products';
import { DEFAULT_DEPTH_CAROUSEL, useSiteContent } from '@/lib/site-store';
import Button from '@/components/ui/Button';
import DepthCarousel, {
  type DepthCarouselHandle,
  type DepthCarouselItem,
} from '@/components/ui/DepthCarousel';
import {
  ClipReveal,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion-primitives';

export interface ProductLinksProps {
  variant?: 'showcase' | 'compact';
}

/** Visual software product showcase backed by interactive ReactBits DepthCarousel (`showcase`) or compact directory row (`compact`). */
export default function ProductLinks({ variant = 'showcase' }: ProductLinksProps) {
  const { content } = useSiteContent();
  const depthConfig = content.depthCarousel ?? DEFAULT_DEPTH_CAROUSEL;
  const activeProducts = useMemo(
    () => (content.products ?? PRODUCTS).filter((p) => !('enabled' in p && p.enabled === false)),
    [content.products]
  );
  const carouselRef = useRef<DepthCarouselHandle | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const showcaseItems = useMemo<DepthCarouselItem[]>(
    () =>
      activeProducts.map((p) => ({
        id: p.slug,
        image: p.image,
        alt: p.imageAlt,
        title: p.name,
        subtitle: p.category,
        href: `/products/${p.slug}`,
      })),
    [activeProducts]
  );

  if (activeProducts.length === 0) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <section className="border-b border-slate-200 bg-slate-50/70 py-10" aria-labelledby="product-links-heading">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <h2 id="product-links-heading" className="font-display text-xl font-semibold tracking-tight text-slate-950">
                Our Software Products
              </h2>
              <Link
                href="/products"
                className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors"
              >
                <span>All products</span>
                <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <StaggerGroup className="grid gap-4 pt-6 md:grid-cols-3">
            {activeProducts.map((p) => (
              <StaggerItem key={p.slug} y={14}>
                <Link
                  href={`/products/${p.slug}`}
                  className="group rounded-xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-4 hover:border-slate-300 hover:-translate-y-0.5 hover:shadow-xs transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-950 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{p.category}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-950 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    );
  }

  if (depthConfig.enabled === false) {
    return null;
  }

  const safeIdx = activeProducts.length > 0 ? Math.min(activeIdx, activeProducts.length - 1) : 0;
  const activeProduct = activeProducts[safeIdx] || activeProducts[0];
  const stageHeight = Math.max(380, (depthConfig.cardHeight ?? 395) + 48);

  return (
    <section
      className="bg-transparent py-12 sm:py-20 overflow-hidden"
      aria-labelledby="product-links-heading"
    >
      <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-5 sm:pb-6 border-b border-slate-100">
          <div>
            <ClipReveal duration={0.62}>
              <h2 id="product-links-heading" className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                {depthConfig.headline || "Software Products Built In-House"}
              </h2>
            </ClipReveal>
            <ClipReveal delay={0.08} duration={0.6}>
              <p className="mt-2.5 text-base text-slate-600 max-w-2xl">
                {depthConfig.subtitle ?? "Focused SaaS platforms operating daily across freight, jewellery retail, and hospitality."}
              </p>
            </ClipReveal>
          </div>
          {depthConfig.ctaText !== "" && (
          <Link
            href={depthConfig.ctaHref || "/products"}
            className="group inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:text-blue-600 underline underline-offset-4 decoration-slate-300 hover:decoration-blue-600 transition-colors shrink-0"
          >
            <span>{depthConfig.ctaText || "All products"}</span>
            <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
          </Link>
          )}
        </div>

        {/* Split Showcase: Left pure 3D DepthCarousel cards, Right synchronized product details */}
        <div className="mt-6 lg:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 xl:gap-14 items-center">
          <div
            className="lg:col-span-7 relative w-full h-[270px] sm:h-[360px] lg:h-[var(--dc-stage-h)]"
            style={{ '--dc-stage-h': `${stageHeight}px` } as CSSProperties}
          >
            <DepthCarousel
              ref={carouselRef}
              items={showcaseItems}
              {...depthConfig}
              showControls={false}
              showIndicators={false}
              onChange={(idx) => setActiveIdx(idx)}
            />
          </div>

          {activeProduct && (
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div key={activeProduct.slug} className="ft-product-detail-enter">
                <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                  {activeProduct.name}
                </h3>
                <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-xl">
                  {activeProduct.description}
                </p>

                {activeProduct.workflows.length > 0 && (
                  <ul className="mt-6 space-y-2.5 border-t border-slate-200/80 pt-5">
                    {activeProduct.workflows.slice(0, 3).map((wf) => (
                      <li key={wf.title} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span className="font-medium text-slate-800">{wf.title}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  href={`/products/${activeProduct.slug}`}
                  variant="primary"
                  size="md"
                  icon={
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  }
                >
                  Explore {activeProduct.name}
                </Button>

                {activeProducts.length > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => carouselRef.current?.prev()}
                      aria-label="Previous software product"
                      className="w-11 h-11 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => carouselRef.current?.next()}
                      aria-label="Next software product"
                      className="w-11 h-11 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
