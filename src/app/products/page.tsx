import Link from 'next/link';
import { PRODUCTS } from '@/lib/products';
import { buildPageMetadata, buildBreadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';

export const metadata = buildPageMetadata({
  title: 'Software Products — Transport, Jewellery & Restaurant Operations',
  description: 'Explore SancharOne transport management software, JewelFlows jewellery billing and inventory, and RestroOne restaurant POS, QR ordering and kitchen display.',
  path: '/products',
});

export default function ProductsPage() {
  return <>
    <JsonLd id="ld-products-breadcrumb" data={buildBreadcrumbJsonLd([{name:'Home',path:'/'},{name:'Products',path:'/products'}])} />
    <div className="bg-white text-slate-950">
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-32 sm:pt-40 lg:px-8">
        <Breadcrumbs items={[{name:'Home',href:'/'},{name:'Products'}]} />
        <p className="mb-4 mt-10 text-xs font-semibold uppercase tracking-widest text-slate-500">Factual Technologies / Products</p>
        <h1 className="max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl">Software built around<br className="hidden sm:block" /> the work you do.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">Compare our transport, jewellery and restaurant products by the workflows your team needs. Explore each product, then request a walkthrough with your own operating requirements.</p>
      </section>
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {PRODUCTS.map((p,i) => <article key={p.slug} className="grid gap-10 border-t border-slate-200 py-14 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="mb-5 font-mono text-sm text-slate-500">0{i+1} / {p.name}</p>
            <h2 className="font-display text-3xl font-bold tracking-tight"><Link href={`/products/${p.slug}`} className="hover:underline">{p.category}</Link></h2>
            <p className="mt-5 leading-relaxed text-slate-600">{p.description}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">For {p.audience.charAt(0).toLowerCase()+p.audience.slice(1)}</p>
            <Link href={`/products/${p.slug}`} className="mt-8 inline-block rounded-lg bg-slate-950 px-6 py-3 font-semibold text-white">Explore {p.name} →</Link>
          </div>
          <figure>
            <ShowcaseImage src={p.image} alt={p.imageAlt} ratio="16/10" />
            <figcaption className="mt-3 text-xs leading-relaxed text-slate-500">{p.imageCaption}</figcaption>
          </figure>
        </article>)}
      </div>
    </div>
  </>;
}
