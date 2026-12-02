import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, getProduct, buildProductJsonLd, getProductInquiryMessage, getPublishedProductCase } from '../src/lib/products';

test('unknown and inherited product names never select a product or populate an enquiry', () => {
  for (const slug of ['unknown', '__proto__', 'constructor', '']) {
    assert.equal(getProduct(slug), undefined);
    assert.equal(getProductInquiryMessage(slug), '');
  }
});

test('three distinct products describe buyer workflows without fabricated offers or reviews', () => {
  assert.deepEqual(PRODUCTS.map(p => p.slug), ['sancharone', 'jewelflows', 'restroone']);
  for (const p of PRODUCTS) {
    const schema = buildProductJsonLd(p);
    assert.equal(schema['@type'], 'SoftwareApplication');
    assert.equal(schema.url, `https://factualtechnologies.tech/products/${p.slug}`);
    assert.ok(p.workflows.length >= 4);
    assert.ok(p.demoChecklist.length >= 3);
    assert.equal('offers' in schema, false);
    assert.equal('aggregateRating' in schema, false);
    assert.equal('review' in schema, false);
    assert.match(getProductInquiryMessage(p.slug), new RegExp(p.name));
  }
});

test('case-study links only use current published cases, never fabricated fallback slugs', () => {
  const p = PRODUCTS[0];
  assert.equal(getPublishedProductCase(p, []), undefined);
  assert.equal(getPublishedProductCase(p, [{title:'Unrelated transport build'}]), undefined);
  assert.equal(getPublishedProductCase(p, [{title:'SancharOne — Multi-Branch Road Freight ERP & TMS'}]), '/work/sancharone-multi-branch-road-freight-erp-tms');
});

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ContactClient from '../src/app/contact/ContactClient';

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
