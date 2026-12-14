import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { PRODUCTS, type ProductSpec, getProduct, buildProductJsonLd, getPublishedProductCase } from '@/lib/products';
import { buildPageMetadata, buildBreadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { getPublicSiteContent } from '@/lib/server/public-content';
import JsonLd from '@/components/seo/JsonLd';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { ShowcaseImage } from '@/components/ui/EditorialMedia';

export function generateStaticParams() {
  return PRODUCTS.map(p => ({slug:p.slug}));
}

async function ProductCaseStudyLink({ product }: { product: ProductSpec }) {
  const { projects } = await getPublicSiteContent();
  const caseHref = getPublishedProductCase(product, projects);
  if (!caseHref) return null;
  return <Link href={caseHref} className="mt-6 block font-semibold underline underline-offset-4">Read the {product.name} project overview →</Link>;
}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}): Promise<Metadata> {
  const {slug} = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  return buildPageMetadata({title:p.title,description:p.description,path:`/products/${p.slug}`,imagePath:p.image,absoluteTitle:true});
}

export default async function ProductPage({params}:{params:Promise<{slug:string}>}) {
  const {slug} = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const inquiryHref = `/contact?product=${p.slug}#inquiry-form`;
  return <>
    <JsonLd id="ld-product" data={buildProductJsonLd(p)} />
    <JsonLd id="ld-product-faq" data={buildFaqJsonLd(p.faqs)} />
    <JsonLd id="ld-product-breadcrumb" data={buildBreadcrumbJsonLd([{name:'Home',path:'/'},{name:'Products',path:'/products'},{name:p.name,path:`/products/${p.slug}`}])} />
    <div className="bg-white text-slate-950">
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-32 sm:pt-40 lg:px-8">
        <Breadcrumbs items={[{name:'Home',href:'/'},{name:'Products',href:'/products'},{name:p.name}]} />
        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">{p.name} / By Factual Technologies</p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">{p.category}</h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">{p.description}</p>
            <Link href={inquiryHref} className="mt-8 inline-block rounded-lg bg-slate-950 px-6 py-3 font-semibold text-white">Request a {p.name} walkthrough →</Link>
            {p.website && <a href={p.website} className="mt-5 block text-sm font-semibold underline underline-offset-4">Visit the official {p.name} website →</a>}
          </div>
          <aside className="border-l-2 border-slate-900 pl-6 lg:mt-10">
            <h2 className="font-semibold">Built for</h2>
            <p className="mt-3 leading-relaxed text-slate-600">{p.audience}</p>
            <a href="#workflows" className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">Explore the workflows ↓</a>
          </aside>
        </div>
        <figure className="mt-12">
          <ShowcaseImage src={p.image} alt={p.imageAlt} ratio="16/10" priority />
          <figcaption className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-500">{p.imageCaption}</figcaption>
        </figure>
      </section>
      <section id="workflows" className="border-y border-slate-200 bg-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Inside {p.name}</p>
          <h2 className="font-display text-3xl font-bold tracking-tight">The workflows, connected.</h2>
          <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {p.workflows.map((w,i) => <article key={w.title} className="border-t border-slate-200 pt-6">
              <p className="mb-3 font-mono text-xs text-slate-400">0{i+1}</p>
              <h3 className="font-display text-xl font-bold">{w.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-600">{w.description}</p>
            </article>)}
          </div>
        </div>
      </section>
      {p.demoEvidence && <section id="demo-walkthrough" className="border-b border-slate-200 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500">Inside the demo / <time dateTime={p.demoEvidence.observedOn}>2 December 2026</time></p>
          <h2 className="max-w-4xl font-display text-3xl font-bold tracking-tight">{p.demoEvidence.title}</h2>
          <p className="mt-5 max-w-3xl leading-relaxed text-slate-600">{p.demoEvidence.summary}</p>
          <figure className="mt-10">
            <a href={p.demoEvidence.image.src} className="block rounded-xl border border-slate-200 focus-visible:outline-2 focus-visible:outline-offset-4" aria-label={`Open full-size ${p.name} demo screenshot`}>
              <Image src={p.demoEvidence.image.src} alt={p.demoEvidence.image.alt} width={p.demoEvidence.image.width} height={p.demoEvidence.image.height} unoptimized className="h-auto w-full rounded-xl" />
            </a>
            <figcaption className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-500">{p.demoEvidence.image.caption} Select the image to view it full size.</figcaption>
          </figure>
          <ol className="mt-12 grid gap-8 lg:grid-cols-3">
            {p.demoEvidence.steps.map((step,i) => <li key={step.title} className="border-t border-slate-200 pt-5">
              <p className="mb-3 font-mono text-xs text-slate-400">0{i+1}</p>
              <h3 className="font-display text-xl font-bold">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-600">{step.detail}</p>
            </li>)}
          </ol>
          <p className="mt-10 max-w-4xl border-l-2 border-slate-300 pl-5 text-sm leading-relaxed text-slate-500"><strong>What this walkthrough verifies: </strong>{p.demoEvidence.verificationLimit}</p>
        </div>
      </section>}
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <h2 className="font-display text-3xl font-bold tracking-tight">See it with your workflow.</h2>
          <p className="mt-5 leading-relaxed text-slate-600">A useful demo should answer how {p.name} fits your business. Bring anonymised examples and use this checklist to evaluate the product before deciding.</p>
          <Suspense fallback={null}>
            <ProductCaseStudyLink product={p} />
          </Suspense>
          {p.website && <a href={p.website} className="mt-4 block font-semibold underline underline-offset-4">Visit the {p.name} website →</a>}
        </div>
        <ol className="space-y-5">
          {p.demoChecklist.map((item,i) => <li key={item} className="flex gap-4 border-b border-slate-200 pb-5"><span className="font-mono text-slate-400">0{i+1}</span><span className="leading-relaxed">{item}</span></li>)}
        </ol>
      </section>
      <section className="border-t border-slate-200 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="mb-8 font-display text-3xl font-bold tracking-tight">Questions before a walkthrough</h2>
          {p.faqs.map(f => <details key={f.q} className="border-b border-slate-200 py-5"><summary className="cursor-pointer text-lg font-semibold">{f.q}</summary><p className="mt-4 leading-relaxed text-slate-600">{f.a}</p></details>)}
        </div>
      </section>
      <section className="bg-slate-950 px-6 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm text-slate-400">Your next step</p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl font-bold tracking-tight sm:text-4xl">Discuss {p.name} for your business.</h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-slate-300">Tell us your locations, team size, current process and must-have workflows. Ask for a walkthrough and a quote covering setup, migration, training and support.</p>
          <Link href={inquiryHref} className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-slate-950">Enquire about {p.name} →</Link>
          <Link href="/products" className="ml-0 mt-6 block text-sm text-slate-300 underline underline-offset-4">Explore all products</Link>
        </div>
      </section>
    </div>
  </>;
}
