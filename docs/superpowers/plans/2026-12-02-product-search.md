# Product search implementation plan

> Use superpowers:executing-plans to implement inline; existing local branch contains the preceding SEO work.

**Goal:** Make the three products evaluable by buyers and establish an honest search baseline.
**Architecture:** One typed product registry, server-rendered index/detail routes, shared discovery component, existing contact form. Existing Next.js/React/Tailwind; no dependency additions.
**Spec:** docs/superpowers/specs/2026-12-02-product-search-design.md

Constraints: zero spend; local only; no invented results, reviews, pricing or feature guarantees; CMS data remains public-only; no production writes.
Review focus: invalid product identifiers, enquiry handoff losing buyer context, duplicate canonicals, image context and unsupported claims, product removal from public CMS.

- [x] Capture public source ledger and Search Console product-query baseline.
- [x] Add registry and tests for product identity, honest software schema, case matching and unknown slugs; observe failure, implement.
- [x] Build product index/detail with workflows, images, FAQs, demo checklist and working enquiry context.
- [x] Link homepage, Work, footer, sitemap and text summaries; retain existing case URLs.
- [x] Run tests/build/lint, verify HTTP and browser layout, document evidence and remaining gaps.

## Verification and remaining work
- 36/36 tests passed; production build passed; lint zero errors / 78 existing warnings; diff whitespace clean.
- Three product HTTP pages: one heading and canonical, visible matching FAQs/schema, correct official links and product enquiry context. Home/Work/index/sitemap/text-summary links checked.
- Desktop RestroOne visual check; mobile 390px all three pages have no horizontal overflow; mobile RestroOne CTA reaches editable product enquiry. No submission sent.
- Independent read-only product review: no material findings.
- Official domains confirmed by user; standalone sites audited read-only. SancharOne source location requested for crawler-route fix; product-domain Search Console performance remains unmeasured.
- User-facing evidence HTML and baseline CSV saved in conversation outputs. No deployment, push, spend or production database writes.

## Approved demo-evidence follow-up
- [x] Inspect the three user-supplied logged-in demos without business-record mutations.
- [x] Capture publication-suitable screenshots and record per-claim verification limits.
- [x] Add original demo walkthroughs to existing company product pages and text summaries; no new keyword routes.
- [x] Verify build, schema, image serving and desktop/mobile layout; retain no-live/zero-spend scope.

Verification: 37 tests passed; final production build passed; lint zero errors / 78 existing warnings; diff whitespace clean. Actual captures served locally and screenshot schema/full text summary verified. Review returned no material findings. No publication or paid activity.
