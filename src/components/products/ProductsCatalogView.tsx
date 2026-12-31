'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ProductSpec } from '@/lib/products';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Button from '@/components/ui/Button';

export interface ProductsCatalogViewProps {
  products: ReadonlyArray<ProductSpec>;
}

/**
 * Bold, uncluttered SaaS product index: dark full-bleed hero, alternating open
 * product rows with crisp UI screenshots, and a clean hairline comparison table.
 */
export default function ProductsCatalogView({
  products,
}: ProductsCatalogViewProps) {
  return (
    <div className="min-h-screen w-full bg-white text-slate-950 overflow-x-clip">
      {/* 1. Bold Full-Bleed Light Hero */}
      <section className="pt-28 pb-14 sm:pt-36 sm:pb-20 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
          <Breadcrumbs
            items={[{ name: 'Home', href: '/' }, { name: 'Products' }]}
          />

          <div className="space-y-5 max-w-5xl">
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[84px] font-semibold tracking-tight text-slate-950 leading-[0.98] [text-wrap:balance]">
              Software built for real operations.
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed max-w-2xl [text-wrap:pretty]">
              Explore our transport, jewellery, and restaurant products. Inspect each workflow, compare them side by side, and book a walkthrough.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button href="/contact" variant="primary" size="lg">
              Request a walkthrough
            </Button>
            <a
              href="#suite-showcase"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 border-b border-slate-300 hover:border-slate-950 pb-1 transition-colors"
            >
              Browse products
            </a>
            <a
              href="#suite-comparison"
              className="text-sm font-medium text-slate-700 hover:text-slate-950 border-b border-slate-300 hover:border-slate-950 pb-1 transition-colors"
            >
              Compare side by side
            </a>
          </div>
        </div>
      </section>

      {/* 2. Alternating Open Product Rows (Dark Band, Zero Cards) */}
      <section
        id="suite-showcase"
        aria-label="Software products"
        className="bg-slate-950 text-white scroll-mt-20"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 divide-y divide-white/12">
          {products.map((p, idx) => (
            <article
              key={p.slug}
              className="py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <Link
                href={`/products/${p.slug}`}
                tabIndex={-1}
                aria-hidden="true"
                className={`lg:col-span-6 block relative w-full aspect-[16/10] overflow-hidden rounded-xl bg-slate-900 border border-white/10 ${
                  idx % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <Image
                  src={p.image}
                  alt={p.imageAlt}
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </Link>

              <div
                className={`lg:col-span-6 space-y-5 min-w-0 ${
                  idx % 2 === 1 ? 'lg:order-1' : ''
                }`}
              >
                <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                  <span className="tabular-nums">{String(idx + 1).padStart(2, '0')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.category}</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white leading-[1.06]">
                  <Link
                    href={`/products/${p.slug}`}
                    className="hover:text-blue-400 transition-colors"
                  >
                    {p.name}
                  </Link>
                </h2>

                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  {p.description}
                </p>

                {p.workflows.length > 0 && (
                  <p className="text-xs sm:text-sm font-mono text-slate-400 leading-relaxed">
                    {p.workflows.map((wf) => wf.title).join(' · ')}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <Link
                    href={`/products/${p.slug}`}
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-white border-b border-white/30 pb-1 hover:text-blue-400 hover:border-blue-400 transition-colors"
                  >
                    <span>Explore {p.name}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/contact?product=${p.slug}#inquiry-form`}
                    className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    Request walkthrough
                  </Link>
                  {p.website && (
                    <a
                      href={p.website}
                      className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      <span>Official site</span>
                      <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Clean Hairline Side-by-Side Comparison (White Band) */}
      <section
        id="suite-comparison"
        aria-label="Compare software products side by side"
        className="bg-white text-slate-950 py-14 sm:py-24 scroll-mt-20"
      >
        <div className="max-w-[1360px] mx-auto px-6 sm:px-10 lg:px-12 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
              Compare side by side
            </h2>
            <p className="text-base text-slate-600">
              Match the right product to your team and request a walkthrough using your real workflow.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-y border-slate-200 text-xs font-mono text-slate-500">
                  <th className="py-4 pr-6 font-medium">Product</th>
                  <th className="py-4 pr-6 font-medium">Built for</th>
                  <th className="py-4 pr-6 font-medium">Workflows</th>
                  <th className="py-4 text-right font-medium">Walkthrough</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm sm:text-base">
                {products.map((p) => (
                  <tr key={p.slug}>
                    <td className="py-6 pr-6 align-top whitespace-nowrap">
                      <Link
                        href={`/products/${p.slug}`}
                        className="font-display text-xl font-semibold text-slate-950 hover:text-blue-700 transition-colors"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs font-mono text-slate-500 mt-1">{p.category}</p>
                    </td>
                    <td className="py-6 pr-6 align-top text-slate-600 leading-relaxed max-w-sm">
                      {p.audience}
                    </td>
                    <td className="py-6 pr-6 align-top text-slate-600 leading-relaxed">
                      {p.workflows.length} modules
                    </td>
                    <td className="py-6 align-top text-right whitespace-nowrap">
                      <Link
                        href={`/contact?product=${p.slug}#inquiry-form`}
                        className="inline-flex items-center gap-1.5 font-medium text-slate-950 hover:text-blue-700 transition-colors"
                      >
                        <span>Book demo</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
