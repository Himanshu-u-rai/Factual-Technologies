import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  PRODUCTS,
  getProduct,
  buildProductJsonLd,
  getProductInquiryMessage,
  getPublishedProductCase,
  findProductForProject,
} from '../src/lib/products';
import { buildPageMetadata } from '../src/lib/seo';
import { generateMetadata as generateProductMetadata } from '../src/app/products/[slug]/page';
import ContactClient from '../src/app/contact/ContactClient';

test('unknown and inherited product names never select a product or populate an enquiry', () => {
  for (const slug of ['unknown', '__proto__', 'constructor', '']) {
    assert.equal(getProduct(slug), undefined);
    assert.equal(getProductInquiryMessage(slug), '');
  }
});

test('three distinct products describe buyer workflows without fabricated offers, reviews, or unverified G2 links', () => {
  assert.deepEqual(PRODUCTS.map(p => p.slug), ['sancharone', 'jewelflows', 'restroone']);
  for (const p of PRODUCTS) {
    assert.equal('g2Profile' in p, false);
    const schema = buildProductJsonLd(p) as Record<string, unknown>;
    assert.equal(schema['@type'], 'SoftwareApplication');
    assert.equal(schema.url, `https://factualtechnologies.tech/products/${p.slug}`);
    assert.deepEqual(schema.sameAs, [p.website]);
    assert.doesNotMatch(JSON.stringify(schema), /g2\.com/i);
    assert.ok(p.workflows.length >= 4);
    assert.ok(p.demoChecklist.length >= 3);
    assert.equal('offers' in schema, false);
    assert.equal('aggregateRating' in schema, false);
    assert.equal('review' in schema, false);
    assert.match(getProductInquiryMessage(p.slug), new RegExp(p.name));

    const withoutWebsite = buildProductJsonLd({ ...p, website: undefined }) as Record<string, unknown>;
    assert.equal('sameAs' in withoutWebsite, false);
  }
});

test('unified project-to-product matcher handles exact, separator variants, and rejects non-matching titles', () => {
  assert.equal(findProductForProject('SancharOne')?.slug, 'sancharone');
  assert.equal(findProductForProject('sancharone')?.slug, 'sancharone');
  assert.equal(findProductForProject('  JewelFlows  ')?.slug, 'jewelflows');
  assert.equal(findProductForProject('SancharOne — Multi-Branch Road Freight ERP & TMS')?.slug, 'sancharone');
  assert.equal(findProductForProject('SancharOne—Multi-Branch')?.slug, 'sancharone');
  assert.equal(findProductForProject('JewelFlows - Cloud ERP & POS')?.slug, 'jewelflows');
  assert.equal(findProductForProject('JewelFlows-POS')?.slug, 'jewelflows');
  assert.equal(findProductForProject('RestroOne: Restaurant POS')?.slug, 'restroone');
  assert.equal(findProductForProject('restroone:kds')?.slug, 'restroone');

  for (const nonMatch of [
    '',
    '   ',
    'Unrelated transport build',
    'SancharOneX',
    'SancharOne2',
    'JewelFlowsPro',
    'RestroOneApp',
    'JewelFlow — Retail',
    'Custom SancharOne Migration',
    'Alternative to RestroOne',
  ]) {
    assert.equal(findProductForProject(nonMatch), undefined, `Expected no match for "${nonMatch}"`);
  }
});

test('case-study links only use current published cases matching the unified matcher, never fabricated fallback slugs', () => {
  const sanchar = PRODUCTS[0];
  assert.equal(getPublishedProductCase(sanchar, []), undefined);
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'Unrelated transport build' }]), undefined);
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'SancharOnePlus' }]), undefined);
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'Custom SancharOne Integration' }]), undefined);
  assert.equal(
    getPublishedProductCase(sanchar, [{ title: 'SancharOne — Multi-Branch Road Freight ERP & TMS' }]),
    '/work/sancharone-multi-branch-road-freight-erp-tms'
  );
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'SancharOne' }]), '/work/sancharone');
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'SancharOne-ERP' }]), '/work/sancharone-erp');
  assert.equal(getPublishedProductCase(sanchar, [{ title: 'SancharOne: Road Freight' }]), '/work/sancharone-road-freight');
});

test('product metadata uses absoluteTitle so product names are not duplicated with site suffix', async () => {
  for (const p of PRODUCTS) {
    const meta = await generateProductMetadata({ params: Promise.resolve({ slug: p.slug }) });
    assert.deepEqual(meta.title, { absolute: p.title });
    assert.equal(meta.openGraph?.title, p.title);
    assert.equal(meta.twitter?.title, p.title);
    assert.equal(meta.alternates?.canonical, `/products/${p.slug}`);
  }

  const templated = buildPageMetadata({ title: 'Products', description: 'Catalog', path: '/products' });
  assert.equal(templated.title, 'Products');
  assert.equal(templated.openGraph?.title, 'Products | Factual Technologies');
});

test('product enquiry renders editable buyer context in the existing form', () => {
  const html = renderToStaticMarkup(createElement(ContactClient, {
    productName: 'RestroOne', initialMessage: getProductInquiryMessage('restroone'),
  }));
  assert.match(html, /Discuss RestroOne for your business/);
  assert.match(html, /I would like a RestroOne walkthrough/);
  assert.match(html, /id="inquiry-form"/);
});

test('software schema cites captured demo screenshots and does not call an illustration a screenshot', () => {
  for (const product of PRODUCTS) {
    assert.ok(product.demoEvidence);
    const schema = buildProductJsonLd(product) as Record<string, unknown>;
    assert.equal(schema.screenshot, 'https://factualtechnologies.tech' + product.demoEvidence.image.src);
    assert.match(product.demoEvidence.verificationLimit, /did not/i);
    assert.equal(product.demoEvidence.observedOn, '2026-12-02');
    const withoutCapture = buildProductJsonLd({...product, demoEvidence: undefined}) as Record<string, unknown>;
    assert.equal(withoutCapture.screenshot, undefined);
  }
});
