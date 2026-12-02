# Factual Technologies: free SEO operations

Recorded 2026-12-02. Budget: zero. No paid software, advertising, directories, backlink packages, new subscriptions or APIs are authorised. No code from this task has been pushed or deployed. Work is on the local `codex/seo-foundation` branch.

## Search Console baseline

Property: https://factualtechnologies.tech/ (existing verified URL-prefix property).

| Report inspected | Observed value | Interpretation |
| --- | --- | --- |
| Web performance, selected 3 months | 27 impressions; 0 clicks; 0% CTR; average position 30.8 | Chart covers Nov 25–30, 2026; too little data to judge target-service rankings. |
| Queries | Examples include `factual engine sdk` and `best runtime guardrails for ai agents in production` | Brand-name ambiguity and technical article exposure; these are not evidence of visibility for development-service purchase queries. |
| Page indexing aggregate | 5 indexed; 20 not indexed: 11 crawled, 9 discovered | Historical aggregate; do not assume every listed URL is still excluded. |
| URL Inspection: /services | URL is on Google; page indexed; crawl/indexing allowed; fetch successful; inspected URL is canonical | More specific result contradicts aggregate exclusion list. Last crawl reported Nov 28, 2026, 11:30:04 PM, smartphone Googlebot. |
| Sitemap | /sitemap.xml: Success; 34 discovered pages; submitted Nov 26, last read Nov 30 | Already submitted; no duplicate submission needed. |
| Generative AI report | 1 impression; 0 clicks | One existing engineering article, not a confirmed recommendation of the company's development services. |
| Core Web Vitals overview | No field data | Insufficient field observations; not a passing performance score. |
| HTTPS / breadcrumbs overview | 7 HTTPS, 0 non-HTTPS; 6 valid breadcrumb items, 0 invalid | Report coverage differs from indexing totals; do not combine these into an invented indexed-page count. |

The AI impression was attributed to `/blog/specification-led-engineering-claude-gemini-gpt6-future`. No indexing requests, validation requests, removals, sitemap mutations or purchases were performed.

## Local improvements prepared

- Request-scoped public CMS content initializes HTML and hydration, with matching organization/about/contact/services/work structured data.
- Correct fallback location: Kutch, Gujarat, India. Default leadership contains Priyanshu Rai only. Successful empty CMS lists stay empty.
- Public props exclude inquiry messages; published projects are loaded separately from drafts. Admin editing remains gated on successful protected hydration.
- New commercial pages: `/services/website-development`, `/services/custom-software-development`, `/services/saas-development`.
- Visible service links on homepage and services page; canonical service URLs, Service/FAQ structured data, sitemap and existing text summaries use the service registry.
- Existing engineering service URLs remain. Related service work and articles read published data rather than static examples.
- Service copy discusses scope, deliverables, ownership, integrations, estimates and release process without invented prices, case metrics, endorsements or certifications.

## Before a future approved publication

1. Review the three service pages and whether each service, process statement and commercial promise accurately represents the business.
2. Verify current CMS project descriptions and rights to use names, screenshots and results. Obtain real client permission before adding testimonials. Audit existing generic client names and compliance claims; this task does not certify those claims.
3. Confirm the company profile URL is `https://github.com/factualtechnologies`; set this in live CMS settings during the approved release if they still contain the generic GitHub homepage. Add a LinkedIn link only after the actual company profile exists.
4. Use the normal project deployment procedure only after explicit approval supersedes the no-live instruction. This local work alone cannot change Google rankings.
5. Avoid production database access during local tests. The test server runs with `DATABASE_URL` disabled; local fallbacks are not a preview of every live CMS project.

## After publication, using free tools

1. Inspect source HTML and rendered pages for the same current address, leadership and projects. Check contact, service and work links, canonicals, one primary heading, and public indexing settings.
2. Validate structured data using Schema.org Validator and Google's Rich Results Test. Service markup does not promise a Google rich-result feature; FAQs remain useful buyer content without a guaranteed FAQ rich result.
3. In existing Search Console, inspect homepage, services overview and each new service URL. Confirm successful live fetch and canonical, then request indexing once for the important new/changed URLs. Never report a local-only change as a live fix.
4. Confirm the existing sitemap is read successfully after the release. Check crawlability of service links and absence of admin/API URLs from the sitemap.
5. Use free Bing Webmaster Tools if access is available. Verify the same domain, submit the sitemap and inspect AI citation reports where available. The existing IndexNow implementation can notify supported engines; it does not guarantee indexing or ranking.
6. Check crawler access in hosting logs for legitimate Googlebot, Bingbot, OAI-SearchBot and PerplexityBot. Do not weaken authentication or allow arbitrary requests merely because their user-agent claims to be a crawler.

## Weekly review, when a review is run

- Record impressions, clicks, CTR and enquiry counts by service landing page; compare the same date windows, countries and device types. Separate branded searches from service searches.
- Check URL Inspection for priority pages still absent from search. Exclusion labels alone are not proof of a broken page.
- Record the Google AI report and any Bing AI citations separately. An impression, citation, visit and qualified sales enquiry are different measurements.
- Review a small, fixed sample of buyer questions across available AI search tools, recording date, question, tool, sources and whether the company is mentioned. Manual results vary and are not an audited market-share metric.
- Improve content where customer questions are unanswered; do not repeatedly request indexing or publish filler to create activity.
- No ongoing automation is configured by this task; monitoring requires subsequent runs or an explicit scheduled-task request.

## Content priorities

Develop one detailed, accurate case study at a time from JewelFlows, SancharOne and RestroOne. Include the business problem, the team's actual contribution, screenshots, workflow decisions, limitations and only measurable results the business can substantiate. Connect each case study to the most relevant service page.

Publish useful explanations grounded in those projects: jewellery stock and purity workflows, branch permissions in freight software, restaurant ordering/POS integration, and MVP scope trade-offs. Prefer original evidence to a volume target for articles. Do not create near-identical city pages or purchase links. Use free customer/partner references only where truthful and relevant.

A Google Business Profile is appropriate only if the company meets Google's actual in-person customer-contact rules; no fake offices or locations. Kutch is the operating base, not evidence of an office in every city served.

## Sources

- [Google: AI search optimization](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: helpful, reliable content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google: spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [OpenAI: crawler controls](https://developers.openai.com/api/docs/bots)
- [Perplexity: crawler controls](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- [Bing: AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/)
- [Google Business Profile eligibility](https://support.google.com/business/answer/13763036)
