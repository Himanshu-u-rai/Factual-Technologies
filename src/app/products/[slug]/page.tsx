import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import {
  PRODUCTS,
  type ProductSpec,
  buildProductJsonLd,
  getPublishedProductCase,
} from '@/lib/products';
import {
  buildPageMetadata,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from '@/lib/seo';
import { getPublicSiteContent } from '@/lib/server/public-content';
import JsonLd from '@/components/seo/JsonLd';
import ProductDetailView from '@/components/products/ProductDetailView';

export const instant = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

async function loadActiveProducts(): Promise<ProductSpec[]> {
  if (!process.env.DATABASE_URL) return PRODUCTS;
  const content = await getPublicSiteContent();
  return (content.products ?? PRODUCTS).filter(
    (p) => !('enabled' in p && p.enabled === false)
  );
}

async function ProductCaseStudyLink({ product }: { product: ProductSpec }) {
  const { projects } = await getPublicSiteContent();
  const caseHref = getPublishedProductCase(product, projects);
  if (!caseHref) return null;
  return (
    <Link
      href={caseHref}
      className="inline-flex items-center gap-1.5 font-semibold text-sm text-slate-950 hover:text-blue-700 underline underline-offset-4 py-1"
    >
      <span>Read the {product.name} project overview</span>
      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await loadActiveProducts();
  const p = products.find((item) => item.slug === slug);
  if (!p) notFound();
  return buildPageMetadata({
    title: p.title,
    description: p.description,
    path: `/products/${p.slug}`,
    imagePath: p.image,
    absoluteTitle: true,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await loadActiveProducts();
  const p = products.find((item) => item.slug === slug);
  if (!p) notFound();

  return (
    <>
      <JsonLd id="ld-product" data={buildProductJsonLd(p)} />
      <JsonLd id="ld-product-faq" data={buildFaqJsonLd(p.faqs)} />
      <JsonLd
        id="ld-product-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Products', path: '/products' },
          { name: p.name, path: `/products/${p.slug}` },
        ])}
      />
      <ProductDetailView
        product={p}
        caseStudySlot={
          <Suspense fallback={null}>
            <ProductCaseStudyLink product={p} />
          </Suspense>
        }
      />
    </>
  );
}
