import test from "node:test";
import assert from "node:assert/strict";
import { buildOrganizationJsonLd, buildWorkCollectionJsonLd, buildServicesCatalogJsonLd, buildServicePillarJsonLd, normalizeSiteUrl } from "../src/lib/seo";
import { DEVELOPMENT_SERVICE_SLUGS, SERVICE_PILLARS } from "../src/lib/seo-pillars";
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from "../src/lib/site-defaults";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteContentProvider } from "../src/components/providers/SiteContentProvider";
import { useSiteContent, invalidateSiteStore, bootstrapSiteStore } from "../src/lib/site-store";
import ServicesClient from "../src/app/services/ServicesClient";
import * as contentModule from "../src/lib/server/content";
import * as dbModule from "../src/lib/server/db";
import { loadPublicSiteContent } from "../src/lib/server/public-content";

test("organization schema uses the same current address as the public profile", () => {
  const schema = buildOrganizationJsonLd({ address: "Kutch, Gujarat, India" });
  assert.equal((schema.address as Record<string, unknown>).addressLocality, "Kutch");
  assert.doesNotMatch(JSON.stringify(schema), /Ahmedabad/);
});

test("empty CMS leadership stays empty instead of restoring removed profiles", () => {
  const content = mergeSiteContent({ aboutPage: { ...DEFAULT_SITE_CONTENT.aboutPage, teamMembers: [] } });
  assert.deepEqual(content.aboutPage.teamMembers, []);
});

test("an empty published project collection does not advertise fallback projects", () => {
  const schema = buildWorkCollectionJsonLd([]);
  assert.equal((schema.mainEntity as Record<string, unknown>).numberOfItems, 0);
});

test("database fallback identifies the current location and current leadership", () => {
  assert.equal(DEFAULT_SITE_CONTENT.contactPage.officeAddress, "Kutch, Gujarat, India");
  assert.deepEqual(DEFAULT_SITE_CONTENT.aboutPage.teamMembers?.map((p) => p.name), ["Priyanshu Rai"]);
});

test("service schema includes India among the areas served", () => {
  assert.ok((buildServicesCatalogJsonLd().areaServed as string[]).includes("India"));
});

function CompanyProbe() {
  const { content } = useSiteContent();
  return createElement("p", null, `${content.meta.name}: ${content.contactPage.officeAddress}; ${content.aboutPage.teamMembers?.map((p) => p.name).join(",")}`);
}

test("SSR uses each request's CMS snapshot without leaking state between renders", () => {
  const first = mergeSiteContent({
    meta: { ...DEFAULT_SITE_CONTENT.meta, name: "First company" },
    contactPage: { ...DEFAULT_SITE_CONTENT.contactPage, officeAddress: "Bhuj, Gujarat, India" },
    aboutPage: { ...DEFAULT_SITE_CONTENT.aboutPage, teamMembers: [] },
  });
  const second = mergeSiteContent({ meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Second company" } });
  const render = (content: typeof first) => renderToStaticMarkup(createElement(SiteContentProvider, { content }, createElement(CompanyProbe)));
  const a = render(first);
  const b = render(second);
  assert.match(a, /First company: Bhuj/);
  assert.doesNotMatch(a, /Priyanshu|Marcus|Sarah/);
  assert.match(b, /Second company: Kutch/);
  assert.doesNotMatch(b, /First company|Bhuj/);
  assert.equal(render(first), a);
});

test("public loader requests published data and strips messages even from an unexpected result", async (t) => {
  let options: unknown;
  t.mock.method(contentModule, "loadMergedSiteContent", async (args: unknown) => {
    options = args;
    return { ...DEFAULT_SITE_CONTENT, projects: [], messages: [{ id: "private", name: "Private customer", email: "private@example.com", message: "confidential", createdAt: "2026-12-02", read: false }] };
  });
  const content = await loadPublicSiteContent();
  assert.deepEqual(options, { includeUnpublishedProjects: false, includeMessages: false });
  assert.deepEqual(content.projects, []);
  assert.deepEqual(content.messages, []);
});

test("public loader falls back safely when the database is unavailable", async (t) => {
  t.mock.method(contentModule, "loadMergedSiteContent", async () => { throw new Error("offline"); });
  assert.deepEqual(await loadPublicSiteContent(), DEFAULT_SITE_CONTENT);
});

test("published CMS query with zero rows does not resurrect removed case studies", async (t) => {
  t.mock.method(dbModule, "dbQuery", (async () => ({ rows: [] })) as unknown as typeof dbModule.dbQuery);
  const content = await contentModule.loadMergedSiteContent({ includeUnpublishedProjects: false, includeMessages: false });
  assert.deepEqual(content.projects, []);
});

test("commercial services have distinct canonical schema and appear in the service catalog", () => {
  const urls = new Set<string>();
  const catalog = JSON.stringify(buildServicesCatalogJsonLd([]));
  for (const slug of DEVELOPMENT_SERVICE_SLUGS) {
    const service = SERVICE_PILLARS.find((p) => p.slug === slug);
    assert.ok(service, `Missing service ${slug}`);
    const schema = buildServicePillarJsonLd(service);
    assert.equal(schema.url, normalizeSiteUrl(`/services/${slug}`));
    urls.add(schema.url as string);
    assert.ok(catalog.includes(schema.url as string));
  }
  assert.equal(urls.size, 3);
});

test("service catalog uses current CMS services and excludes disabled entries", () => {
  const catalog = JSON.stringify(buildServicesCatalogJsonLd([
    { title: "Current CMS service", description: "Live description", capabilities: ["A"] },
    { title: "Disabled CMS service", description: "Hidden", capabilities: [], enabled: false },
  ]));
  assert.match(catalog, /Current CMS service/);
  assert.doesNotMatch(catalog, /Disabled CMS service|Digital Product Engineering/);
});

test("public server snapshot cannot unlock the admin editor before protected hydration", () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { pathname: "/admin" } } });
  function AdminProbe() {
    return createElement("p", null, useSiteContent().isLoaded ? "editable" : "loading");
  }
  try {
    invalidateSiteStore();
    const markup = renderToStaticMarkup(createElement(SiteContentProvider, { content: DEFAULT_SITE_CONTENT }, createElement(AdminProbe)));
    assert.match(markup, /loading/);
    assert.doesNotMatch(markup, /editable/);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("CMS preserves intentionally empty page collections", () => {
  const content = mergeSiteContent({
    servicesPage: [{ ...DEFAULT_SITE_CONTENT.servicesPage[0], metrics: [], strategicPillars: [], processSteps: [], faqs: [] }],
    aboutPage: { ...DEFAULT_SITE_CONTENT.aboutPage, narrativeParagraphs: [] },
    contactPage: { ...DEFAULT_SITE_CONTENT.contactPage, timeline: [] },
  });
  assert.deepEqual(content.servicesPage[0].metrics, []);
  assert.deepEqual(content.servicesPage[0].strategicPillars, []);
  assert.deepEqual(content.servicesPage[0].processSteps, []);
  assert.deepEqual(content.aboutPage.narrativeParagraphs, []);
  assert.deepEqual(content.contactPage.timeline, []);
});

test("empty services page renders no default FAQs or delivery metrics", () => {
  const content = mergeSiteContent({ servicesPage: [] });
  const html = renderToStaticMarkup(createElement(SiteContentProvider, { content }, createElement(ServicesClient)));
  assert.doesNotMatch(html, /How do you handle intellectual property|Discovery &amp; proof of concept/);
});

test("failed protected fetch keeps the admin editor locked", async (t) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { pathname: "/admin" } } });
  t.mock.method(globalThis, "fetch", async () => new Response("unavailable", { status: 500 }));
  t.mock.method(console, "error", () => {});
  function AdminProbe() { return createElement("p", null, useSiteContent().isLoaded ? "editable" : "loading"); }
  try {
    invalidateSiteStore();
    await bootstrapSiteStore(true);
    const html = renderToStaticMarkup(createElement(SiteContentProvider, { content: DEFAULT_SITE_CONTENT }, createElement(AdminProbe)));
    assert.match(html, /loading/);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    invalidateSiteStore();
  }
});
