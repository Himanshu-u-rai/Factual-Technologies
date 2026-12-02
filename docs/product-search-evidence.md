# Product search evidence — 2 December 2026

## What success means

Qualified non-brand search visits and product enquiries, measured separately for each product and domain. Code checks are release checks, never ranking evidence. No first-page promise, invented traffic estimate, purchased links, paid tools or automatic outreach.

## Observed Search Console baseline

Property inspected: https://factualtechnologies.tech/. Selected period: 3 months; actual chart data Nov 25–30, 2026. Web (text) search, all countries/devices.

- Overall: 27 impressions, 0 clicks, average position 30.8. This position is not a product-keyword rank.
- Custom query filter below: 0 reported impressions, 0 clicks, no query rows. Position is N/A, not position zero. Query filters omit anonymised/low-volume queries, so this is reported visibility only, not a complete absence claim.

```text
(?i)(transport|freight|roadlines|(^|[^a-z])tms([^a-z]|$)|sancharone|jewel|restroone|restaurant|kitchen|(^|[^a-z])pos([^a-z]|$)|kot)
```

Individual URL Inspection (read-only, indexed view, not live test):

| Existing company project URL | Actual result |
| --- | --- |
| /work/sancharone-multi-branch-road-freight-erp-tms | URL not on Google; URL unknown to Google; no referring sitemap or last crawl reported |
| /work/jewelflows-cloud-erp-pos-for-retail-jewellers | Same result |
| /work/restroone-restaurant-pos-qr-ordering-kitchen-display-saas | Same result |

No indexing request was submitted because the prepared publication has not occurred. These company-property results say nothing conclusive about the three standalone product domains.

## Official-domain checks

User explicitly confirmed sancharone.com, restroone.tech and jewelflows.com as the official product domains. Public HTTP checks and browser inspection are observations from one environment, not a crawler-log audit.

| Domain | Observed | Priority and practical consequence |
| --- | --- | --- |
| sancharone.com | Home HTTP 200, descriptive title and description, one H1; no canonical or JSON-LD found. /robots.txt and /sitemap.xml redirect to login with ReturnUrl, ultimately returning login HTML rather than their intended formats. | Highest immediate infrastructure priority on that product: serve public plain-text robots and XML sitemap outside authentication. Then submit/inspect in its own verified Search Console property. Missing robots alone is not proof the homepage cannot rank. |
| restroone.tech | Home and /features, /billing, /pricing, /how-it-works, /faq HTTP 200 with self-canonicals. Home includes JSON-LD. Robots is public and references an XML sitemap with 11 entries. | Has a stronger public-page foundation. Measure this domain's indexing/query data before creating more landing pages. /billing/ is disallowed, whereas the public marketing page is /billing; preserve this distinction. |
| jewelflows.com | Browser renders public retail homepage. Title: JewelFlows — Retail Jewellery Software. Description present; no canonical or JSON-LD in inspected DOM. Direct HTTP homepage and sitemap requests returned 403; robots returned 200 with Cloudflare-managed rules. | Investigate actual Google/Bing/OAI access through verified URL Inspection and hosting logs. A 403 to this client does not prove Googlebot is blocked. Keep training restrictions distinct from search access; do not disable security wholesale. |

The web search tool could not fetch these homepages, although SancharOne/RestroOne responded to ordinary public HTTP requests and JewelFlows rendered in the browser. This discrepancy warrants investigation, not a declaration that all AI systems cannot access them.

No product-domain Search Console performance data was obtained in this run. No search-volume, keyword-difficulty, backlink counts or exact Google rank numbers were obtained. Do not substitute estimates for missing measurements.

## Search intent and page ownership

| Product | Buyer searches to measure | Primary product domain | Company overview prepared |
| --- | --- | --- | --- |
| SancharOne | transport management software; road freight ERP; LR/consignment software; multi-branch transport software | https://sancharone.com/ | /products/sancharone |
| JewelFlows | jewellery billing software; jewellery inventory software; jewellery ERP; barcode/HUID stock software | https://jewelflows.com/ | /products/jewelflows |
| RestroOne | restaurant POS software; restaurant billing software; QR table ordering; kitchen display system | https://restroone.tech/ and existing /billing, /features | /products/restroone |

These are intent hypotheses grounded in supported features, not verified volume or easy-ranking claims. Start with accurate narrow workflows; do not publish cloned city pages. Company overviews identify the maker and direct buyers to official sites; product domains own deeper product evaluation and feature acquisition. Keep each distinct page self-canonical; do not cross-canonical useful distinct pages merely because they describe the same product.

## Competitor observations

Search samples on 2 December 2026 surfaced dedicated product pages, not simply agency service descriptions. Examples: Transport360 (transport360.in), Tiara (tiarasoftwares.com), Servyn (servyn.in), Restrofi (restrofi.com). They explain domain-specific workflows and demo/trial paths. Their customer, uptime and performance claims were not verified or copied. The search tool is not a location-controlled Google rank tracker; no positions are asserted.

A search surfaced www.restroone.com, a different domain. The user confirmed restroone.tech, so claims or metrics from the other domain were excluded. Brand ambiguity is a reason to use a consistent official identity and publisher links, not evidence of affiliation.

## Claim and image provenance

- Public owner-published project descriptions: https://factualtechnologies.tech/api/site-content, captured 2 December 2026. SancharOne: LR lifecycle, branches/GST registrations, godown stock, trip settlement, e-way monitoring, double-entry accounts. RestroOne: POS, QR, floor plan, KDS, recipe/BOM stock, CRM, closing, reports/Tally export. JewelFlows: POS, HUID/barcode, Quick Bills, vault/karigar, schemes/EMIs/repairs, mobile, reports.
- Official SancharOne public homepage independently corroborates much of its product scope; it also describes manifests/challans, own/hired vehicles, fleet documents and branch permissions. Those are public claims, not execution-tested features.
- Official RestroOne homepage corroborates billing, QR, KDS, stock and Tally export; lists Starter/Restaurant/Chain. Tables/KDS are not in Starter. Pricing and trial details are linked to the official site rather than duplicated as permanent prices.
- JewelFlows public browser homepage confirms billing, weight/purity, making/GST, barcode/HUID, customer records, schemes, repairs, cash book, permissions, browser and Android. Local README and landing template corroborate additional scope but are not production verification.
- Existing product images were already published by the company. JewelFlows image explicitly says illustrative/sample data. RestroOne and SancharOne are interface examples; their counts and names are not customer outcomes. No customer testimonials or performance results were created.
- Excluded: numerical module totals, invented client counts, cost savings, guarantees, automatic gold-price feeds, unverified GPS/aggregator integrations, RestroOne offline guarantees and live two-way Tally sync.
- CMS JewelFlows tech tags mention Next.js while the available local product repository is Laravel. New product pages make no stack claim; reconcile the owner-edited tags separately before treating them as technical evidence.

## Prepared local changes

Three product overviews, product index, workflow descriptions, evaluation checklists, FAQs, contextual screenshots and official-site links. Homepage/Work/footer discovery; sitemap/text summaries. Product enquiries populate the existing editable message, so the saved enquiry identifies the requested product. No external analytics or automated submission added.

Existing product project pages now show actual product workflows and demo questions instead of a generic fallback inventing delivery/handover outcomes. Published project links are conditional on current public CMS entries. The editorial product catalogue is intentionally independent: deleting a portfolio case does not silently delete a product from sale; remove a product explicitly from src/lib/products.ts when it is retired.

## Next actions that affect real visibility

1. Publish only after the existing no-live instruction is explicitly superseded. Local work cannot move live rankings.
2. Work only on factualtechnologies.tech, as the user clarified. Standalone product-site crawler observations are context only; do not modify those sources, request source access or treat their fixes as a dependency for the company-site work.
3. Measure the company product pages in the existing Factual Technologies Search Console property. Product-domain reports are a separate scope; their rankings are not inferred from the company property.
4. Use the now-authorised demo observations to strengthen company product pages. See product-demo-observations.md for actual checks and exclusions; do not edit the software projects.
5. After release, inspect each important company/product URL once, request indexing where appropriate, and verify sitemap discovery. Then compare matching 28-day windows by product domain, query group, country and device.
6. Record impressions, clicks and qualified enquiries separately. A qualified enquiry identifies a business, product and relevant need; deduplicate repeat submissions. If there are impressions without clicks, examine query fit/title/snippet; if clicks without enquiries, review demo path and product fit; if pages are absent, diagnose discovery/fetch/content first.
7. Add one permission-backed workflow case per product. Required evidence: real starting problem, implementation scope, dated screenshots with permission, customer quote permission, and defensible measured outcome (or omit numbers). No customer evidence has been supplied yet.
8. Earn relevant free references from actual customers, partners and professional profiles. Prepare outreach for review; do not send messages or manufacture directory reviews. No paid listings or link purchases.

Review at 14 days for discovery/fetch, then 28 and 56 days for comparable search/enquiry trends after publication. These are review intervals, not deadlines for ranking. No scheduled automation has been configured.

## Sources

- https://sancharone.com/
- https://restroone.tech/
- https://jewelflows.com/
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/appearance/ai-features
- https://transport360.in/index.html
- https://www.tiarasoftwares.com/
- https://servyn.in/
- https://restrofi.com/

## Demo evidence update
The user supplied all three signed-in demo accounts and then requested realistic use. Labelled records were created: JewelFlows QB-12 draft; SancharOne JPR26CN000019 booking; RestroOne GF-01/1 through Ready with guest readback and a 0.015 kg butter deduction tied to that ticket in the stock ledger. No payment was taken. See product-demo-observations.md for persisted state and limitations. Only the company-site source was edited; no product code or deployment changed. These are demo execution results, not customer outcomes or ranking gains.
