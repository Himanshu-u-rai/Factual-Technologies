import { Suspense } from 'react';
import { PRODUCTS } from '@/lib/products';
import { getPublicSiteContent } from '@/lib/server/public-content';
import { buildPageMetadata, buildBreadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import ProductsCatalogView from '@/components/products/ProductsCatalogView';

export const metadata = buildPageMetadata({
  title: 'Software Products — Transport, Jewellery & Restaurant Operations',
  description:
    'Explore SancharOne transport management software, JewelFlows jewellery billing and inventory, and RestroOne restaurant POS, QR ordering and kitchen display.',
  path: '/products',
});

async function ProductsContent() {
  const content = await getPublicSiteContent();
  const activeProducts = (content.products ?? PRODUCTS).filter(
    (p) => !('enabled' in p && p.enabled === false)
  );
  return <ProductsCatalogView products={activeProducts} />;
}

export default function ProductsPage() {
  return (
    <>
      <JsonLd
        id="ld-products-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Products', path: '/products' },
        ])}
      />
      <Suspense fallback={<ProductsCatalogView products={PRODUCTS} />}>
        <ProductsContent />
      </Suspense>
    </>
  );
}
