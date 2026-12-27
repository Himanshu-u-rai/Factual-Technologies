import { PRODUCTS } from '@/lib/products';
import { buildPageMetadata, buildBreadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';
import ProductsCatalogView from '@/components/products/ProductsCatalogView';

export const metadata = buildPageMetadata({
  title: 'Software Products — Transport, Jewellery & Restaurant Operations',
  description:
    'Explore SancharOne transport management software, JewelFlows jewellery billing and inventory, and RestroOne restaurant POS, QR ordering and kitchen display.',
  path: '/products',
});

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
      <ProductsCatalogView products={PRODUCTS} />
    </>
  );
}
