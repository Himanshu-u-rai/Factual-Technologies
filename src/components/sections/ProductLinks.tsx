import Link from 'next/link';
import { PRODUCTS } from '@/lib/products';

export default function ProductLinks() {
  return (
    <section className="border-b border-slate-200 bg-slate-50 py-16 sm:py-20" aria-labelledby="product-links-heading">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-slate-200 pb-8">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Software for daily operations</p>
            <h2 id="product-links-heading" className="font-display text-3xl font-bold tracking-tight text-slate-950">Explore our products</h2>
          </div>
          <Link href="/products" className="font-semibold underline underline-offset-4">All products →</Link>
        </div>
        <div className="grid gap-10 pt-8 md:grid-cols-3">
          {PRODUCTS.map(p => (
            <article key={p.slug}>
              <p className="mb-2 text-sm text-slate-500">{p.name}</p>
              <h3 className="font-display text-xl font-bold text-slate-950">
                <Link href={`/products/${p.slug}`} className="hover:underline">{p.category} →</Link>
              </h3>
              <p className="mt-4 leading-relaxed text-slate-600">{p.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
