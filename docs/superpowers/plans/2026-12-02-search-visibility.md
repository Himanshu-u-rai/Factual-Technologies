# Search Visibility Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Make accurate company information and three commercial development services discoverable in HTML and structured data.
**Architecture:** Reuse the CMS, a request-scoped public loader, an initial-content provider and existing service registry/template. No new dependencies.
**Tech Stack:** Next.js 16, React 19, TypeScript, PostgreSQL, Node test runner.
**Spec:** docs/superpowers/specs/2026-12-02-search-visibility-design.md

## Global Constraints
- Zero spending and no paid tools or new dependencies.
- Local branch only. No push, deployment, production database writes or fabricated proof.
- Public snapshots exclude private messages and unpublished content.
- CMS success preserves intentionally empty arrays; fallback only on failure.

## Review Focus
- Different concurrent server renders must not share company data.
- Failed reads use corrected defaults without claiming the database succeeded.
- Empty project and team lists must not resurrect removed entries.
- Client hydration must start with the same content as HTML and schema.
- New service links, canonicals and sitemap entries must resolve consistently.

### Task 1: Public content and schema consistency
**Files:** src/lib/server/public-content.ts; src/components/providers/SiteContentProvider.tsx; src/lib/site-store.ts; src/app/layout.tsx; src/app/{about,contact,services,work}/page.tsx; src/lib/seo.ts; src/lib/site-defaults.ts; src/lib/data.ts; tests/seo.test.ts.
**Interfaces:** getPublicSiteContent(): Promise<FullSiteContent>; SiteContentProvider receives the public snapshot; useSiteContent consumes the provider during SSR/hydration; schema builders accept matching content.
- [x] Add regression tests for CMS address, removed/empty leaders, empty projects and public rendering isolation; observe failures.
- [x] Implement request-scoped loader/context and use matching CMS data for schema. Correct fallback identity and old location references.
- [x] Run tests and TypeScript; inspect rendered HTML with a custom public fixture.

### Task 2: Commercial service discovery
**Files:** src/lib/seo-pillars.ts; src/app/services/[slug]/page.tsx; src/components/sections/DevelopmentServices.tsx; src/app/{HomeClient.tsx,page.tsx,services/ServicesClient.tsx}; src/app/sitemap.ts; tests/seo.test.ts.
**Interfaces:** DEVELOPMENT_SERVICE_SLUGS identifies three entries in SERVICE_PILLARS; shared template, sitemap and summary generation consume the registry.
- [x] Add coverage for required slugs, unique canonicals, structured data URLs and sitemap discovery.
- [x] Add distinct, evidence-conscious service content and visible internal links. Load published related projects instead of stale defaults.
- [x] Run test suite, lint, TypeScript, production build and local route checks including unknown routes.

### Task 3: Free SEO operations and independent review
**Files:** docs/seo-operations.md; outputs SEO status report in the conversation workspace.
- [x] Record actual Search Console reports and limitations, and a free follow-up checklist.
- [x] Review diff, render isolation, privacy, service facts and failure behavior; fix material findings and rerun affected checks.
- [x] Leave all changes local and summarize checks and remaining publication work.

## Execution ledger
- Baseline: 17/17 tests passed; branch codex/seo-foundation includes prior local FAQ correction.
- Ruling: work in a local feature branch in the existing checkout so the user's earlier local FAQ change stays with the SEO work; do not commit or publish automatically.
- Search Console: 5 indexed / 20 not indexed (11 crawled, 9 discovered); sitemap success, 34 discovered; 3-month selected performance shows 27 impressions, 0 clicks, average position 30.8, chart Nov 25–30, 2026. Insufficient Core Web Vitals field data.

- Task 1 complete: public content loader/provider, matched CMS schema, corrected defaults, empty list preservation. Baseline was 17 tests; first implementation reached 25 passing tests.
- Task 2 complete: three commercial services use existing template, visible links, service schema, sitemap and text summaries. Production build and HTML checks passed before review fixes.
- Ruling: keep existing invalid-service streaming/noindex behavior; this predated the SEO changes and Next Cache Components does not support dynamicParams=false. It returns a noindex response; a separate routing/status-code task can improve the HTTP 200 behavior if needed.
- Final review: independent reviewer found P1 public snapshot could unlock admin before protected hydration, and P2 empty service configuration could resurrect defaults. Both fixes reproduced by failing tests first, then passed. Added failed-fetch admin lock and empty rendered FAQ coverage.
- Final review fixes: track successful hydration scope separately from requested scope; public seeding never unlocks admin; preserve empty lists in merge and UI. No unresolved material findings from review. No push/deploy/production DB writes.
- Task 3: Search Console inspection and free operations guide completed; final build/tests/lint and browser verification recorded in the delivery report.

- Final verification: 32/32 tests; production build passed; lint 0 errors / 78 existing warnings; ten public route HTTP/source checks passed; final desktop browser check passed without horizontal overflow. Report saved in the conversation outputs folder.
