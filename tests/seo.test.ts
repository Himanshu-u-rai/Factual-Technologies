import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { buildOrganizationJsonLd, buildWorkCollectionJsonLd, buildServicesCatalogJsonLd, buildServicePillarJsonLd, normalizeSiteUrl } from "../src/lib/seo";
import { DEVELOPMENT_SERVICE_SLUGS, SERVICE_PILLARS } from "../src/lib/seo-pillars";
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from "../src/lib/site-defaults";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteContentProvider } from "../src/components/providers/SiteContentProvider";
import {
  useSiteContent,
  invalidateSiteStore,
  bootstrapSiteStore,
  seedPublicSiteContent,
  getSiteContentSnapshot,
  getSiteStoreState,
} from "../src/lib/site-store";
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

test("RootLayout renders a static shell without app-wide instant opt-out and uses Suspense boundaries", () => {
  const layoutSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "layout.tsx"), "utf8");
  assert.doesNotMatch(layoutSource, /export\s+const\s+instant\s*=/);
  assert.match(layoutSource, /<Suspense\s+fallback=\{null\}>/);
  assert.match(layoutSource, /Kutch, Gujarat, India/);
});

test("SiteContentProvider accepts null/omitted content safely during static-shell SSR", () => {
  const html = renderToStaticMarkup(createElement(SiteContentProvider, null, createElement(CompanyProbe)));
  assert.match(html, /Factual Technologies: Kutch, Gujarat, India/);
  assert.doesNotMatch(html, /Ahmedabad/);
});

test("seedPublicSiteContent strips messages on public routes and never unlocks admin editing", () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  function AdminProbe() {
    const { isLoaded, content } = useSiteContent();
    return createElement("p", null, `${isLoaded ? "editable" : "loading"}:${content.messages.length}`);
  }

  try {
    const leaked = mergeSiteContent({
      meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Public Snapshot Corp" },
      messages: [{ id: "m1", name: "Secret", email: "s@example.com", message: "private", createdAt: "2026-12-02", read: false }],
    });

    Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { pathname: "/admin" } } });
    invalidateSiteStore();
    seedPublicSiteContent(leaked);
    const adminHtml = renderToStaticMarkup(createElement(SiteContentProvider, null, createElement(AdminProbe)));
    assert.match(adminHtml, /loading:0/);
    assert.equal(getSiteContentSnapshot().meta.name, DEFAULT_SITE_CONTENT.meta.name);

    Object.defineProperty(globalThis, "window", { configurable: true, value: { location: { pathname: "/" } } });
    invalidateSiteStore();
    seedPublicSiteContent(leaked);
    assert.equal(getSiteContentSnapshot().meta.name, "Public Snapshot Corp");
    assert.deepEqual(getSiteContentSnapshot().messages, []);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    invalidateSiteStore();
  }
});

test("transitioning from /admin to public routes scrubs messages/snapshots and 401 re-locks admin", async (t) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const mockLocation = { pathname: "/admin" };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: mockLocation } });

  let mode: "admin-ok" | "admin-401" | "public-ok" = "admin-ok";
  t.mock.method(globalThis, "fetch", async (input: unknown) => {
    const url = String(input);
    if (mode === "admin-ok" && url === "/api/admin/site-content") {
      return new Response(
        JSON.stringify({
          content: {
            ...DEFAULT_SITE_CONTENT,
            messages: [{ id: "m-priv", name: "Lead", email: "lead@example.com", message: "NDA", createdAt: "2026-12-02", read: false }],
          },
          snapshots: [{ id: "snap-1", name: "Admin Snap", timestamp: "2026-12-02", author: "Admin", content: DEFAULT_SITE_CONTENT }],
        }),
        { status: 200 }
      );
    }
    if (mode === "admin-401" && url === "/api/admin/site-content") {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }
    if (url === "/api/site-content") {
      return new Response(
        JSON.stringify({
          content: { ...DEFAULT_SITE_CONTENT, meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Public Live" } },
        }),
        { status: 200 }
      );
    }
    return new Response("unexpected", { status: 500 });
  });

  function ScopeProbe() {
    const { isLoaded, content, snapshots } = useSiteContent();
    return createElement("p", null, `${isLoaded ? "editable" : "locked"}:${content.messages.length}:${snapshots.length}:${content.meta.name}`);
  }

  try {
    invalidateSiteStore();
    await bootstrapSiteStore(true);
    assert.deepEqual(getSiteStoreState(), {
      status: "ready",
      loadedScope: "admin",
      readyScope: "admin",
      snapshotsCount: 1,
    });
    assert.equal(getSiteContentSnapshot().messages.length, 1);

    // Expired/unauthorized admin fetch must re-lock editor and scrub snapshots/messages
    mode = "admin-401";
    await bootstrapSiteStore(true);
    assert.deepEqual(getSiteStoreState(), {
      status: "ready",
      loadedScope: "none",
      readyScope: "none",
      snapshotsCount: 0,
    });
    assert.equal(getSiteContentSnapshot().messages.length, 0);
    const adminLockedHtml = renderToStaticMarkup(createElement(SiteContentProvider, null, createElement(ScopeProbe)));
    assert.match(adminLockedHtml, /locked:0:0:Factual Technologies/);

    // Re-authenticate admin, then transition to public route and verify scrubbing
    mode = "admin-ok";
    await bootstrapSiteStore(true);
    assert.equal(getSiteStoreState().readyScope, "admin");
    mockLocation.pathname = "/";
    mode = "public-ok";
    await bootstrapSiteStore(false);
    assert.deepEqual(getSiteStoreState(), {
      status: "ready",
      loadedScope: "public",
      readyScope: "public",
      snapshotsCount: 0,
    });
    assert.equal(getSiteContentSnapshot().meta.name, "Public Live");
    assert.deepEqual(getSiteContentSnapshot().messages, []);

    // Navigating back to /admin before protected fetch resolves must remain locked
    mockLocation.pathname = "/admin";
    const lockedBeforeAdminFetch = renderToStaticMarkup(createElement(SiteContentProvider, null, createElement(ScopeProbe)));
    assert.match(lockedBeforeAdminFetch, /locked:/);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    invalidateSiteStore();
  }
});

test("stale public bootstrap response cannot overwrite a newer admin session", async (t) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const mockLocation = { pathname: "/" };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: mockLocation } });

  let resolveSlowPublic!: (res: Response) => void;
  t.mock.method(globalThis, "fetch", async (input: unknown) => {
    const url = String(input);
    if (url === "/api/site-content") {
      return new Promise<Response>((resolve) => {
        resolveSlowPublic = resolve;
      });
    }
    if (url === "/api/admin/site-content") {
      return new Response(
        JSON.stringify({
          content: { ...DEFAULT_SITE_CONTENT, meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Admin Auth State" } },
          snapshots: [{ id: "snap-race", name: "Race Snap", timestamp: "2026-12-02", author: "Admin", content: DEFAULT_SITE_CONTENT }],
        }),
        { status: 200 }
      );
    }
    return new Response("unexpected", { status: 500 });
  });

  try {
    invalidateSiteStore();
    const slowPublicPromise = bootstrapSiteStore(true);

    // Navigate to /admin while public fetch is still in flight
    mockLocation.pathname = "/admin";
    await bootstrapSiteStore(true);
    assert.equal(getSiteStoreState().readyScope, "admin");
    assert.equal(getSiteContentSnapshot().meta.name, "Admin Auth State");

    // Now resolve the stale public fetch and confirm it is ignored
    resolveSlowPublic(
      new Response(
        JSON.stringify({
          content: { ...DEFAULT_SITE_CONTENT, meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Stale Public" } },
        }),
        { status: 200 }
      )
    );
    await slowPublicPromise;

    assert.equal(getSiteStoreState().readyScope, "admin");
    assert.equal(getSiteStoreState().snapshotsCount, 1);
    assert.equal(getSiteContentSnapshot().meta.name, "Admin Auth State");
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    invalidateSiteStore();
  }
});

test("RootLayout and public pages stream live CMS chrome/content and use skeleton fallbacks", () => {
  const layoutSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "layout.tsx"), "utf8");
  assert.match(layoutSource, /<Suspense\s+fallback=\{<NavbarFallback\s*\/>\}>\s*<PublicNavbarLayer\s*\/>\s*<\/Suspense>/);
  assert.match(layoutSource, /<Suspense\s+fallback=\{<FooterFallback\s*\/>\}>\s*<PublicFooterLayer\s*\/>\s*<\/Suspense>/);

  const fallbacksSource = fs.readFileSync(
    path.join(process.cwd(), "src", "components", "layout", "SiteChromeFallbacks.tsx"),
    "utf8"
  );
  assert.doesNotMatch(fallbacksSource, /useSiteContent\s*\(/);
  assert.doesNotMatch(fallbacksSource, /site-store/);
  assert.match(fallbacksSource, /pathname\?\.startsWith\("\/admin"\)/);

  const homePageSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "page.tsx"), "utf8");
  assert.match(homePageSource, /getPublicSiteContent/);
  assert.match(homePageSource, /<SiteContentProvider\s+content=\{content\}>/);
  assert.match(homePageSource, /<Suspense\s+fallback=\{<HomePageFallback\s*\/>\}>/);

  const workPageSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "work", "page.tsx"), "utf8");
  assert.match(workPageSource, /<Suspense\s+fallback=\{<WorkPageFallback\s*\/>\}>/);
  assert.doesNotMatch(workPageSource, /fallback=\{<WorkClient\s*\/>\}/);

  const aboutPageSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "about", "page.tsx"), "utf8");
  assert.match(aboutPageSource, /<Suspense\s+fallback=\{<AboutPageFallback\s*\/>\}>/);
  assert.doesNotMatch(aboutPageSource, /fallback=\{<AboutClient\s*\/>\}/);

  const servicesPageSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "services", "page.tsx"), "utf8");
  assert.match(servicesPageSource, /<Suspense\s+fallback=\{<ServicesPageFallback\s*\/>\}>/);
  assert.doesNotMatch(servicesPageSource, /fallback=\{<ServicesClient\s*\/>\}/);
});

test("seedPublicSiteContent clears an in-flight admin fetch so public bootstrap still runs", async (t) => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const mockLocation = { pathname: "/admin" };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { location: mockLocation } });

  let resolveSlowAdmin!: (res: Response) => void;
  let publicFetchCount = 0;
  t.mock.method(globalThis, "fetch", async (input: unknown) => {
    const url = String(input);
    if (url === "/api/admin/site-content") {
      return new Promise<Response>((resolve) => {
        resolveSlowAdmin = resolve;
      });
    }
    if (url === "/api/site-content") {
      publicFetchCount += 1;
      return new Response(
        JSON.stringify({
          content: { ...DEFAULT_SITE_CONTENT, meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Fresh Public After Admin" } },
        }),
        { status: 200 }
      );
    }
    return new Response("unexpected", { status: 500 });
  });

  try {
    invalidateSiteStore();
    const slowAdminPromise = bootstrapSiteStore(true);

    // Leave /admin while /api/admin/site-content is still pending, and run SiteContentHydrator first
    mockLocation.pathname = "/";
    seedPublicSiteContent(
      mergeSiteContent({ meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Seeded Public" } })
    );

    assert.equal(getSiteStoreState().loadedScope, "none");
    assert.equal(getSiteStoreState().readyScope, "none");
    assert.equal(getSiteContentSnapshot().meta.name, "Seeded Public");

    // Subsequent bootstrapSiteStore(false) must fetch /api/site-content instead of awaiting the stale admin promise
    await bootstrapSiteStore(false);
    assert.equal(publicFetchCount, 1);
    assert.equal(getSiteStoreState().readyScope, "public");
    assert.equal(getSiteContentSnapshot().meta.name, "Fresh Public After Admin");

    // Late resolution of the cancelled admin fetch must never leak admin messages/snapshots
    resolveSlowAdmin(
      new Response(
        JSON.stringify({
          content: {
            ...DEFAULT_SITE_CONTENT,
            meta: { ...DEFAULT_SITE_CONTENT.meta, name: "Stale Admin Secret" },
            messages: [{ id: "m-late", name: "Secret", email: "x@example.com", message: "NDA", createdAt: "2026-12-02", read: false }],
          },
          snapshots: [{ id: "snap-late", name: "Late Snap", timestamp: "2026-12-02", author: "Admin", content: DEFAULT_SITE_CONTENT }],
        }),
        { status: 200 }
      )
    );
    await slowAdminPromise;

    assert.equal(getSiteStoreState().readyScope, "public");
    assert.equal(getSiteStoreState().snapshotsCount, 0);
    assert.equal(getSiteContentSnapshot().meta.name, "Fresh Public After Admin");
    assert.deepEqual(getSiteContentSnapshot().messages, []);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    invalidateSiteStore();
  }
});

test("admin write endpoints revalidate PUBLIC_SITE_CONTENT_CACHE_TAG cleanly", () => {
  const mutationRoutes = [
    ["src", "app", "api", "admin", "site-content", "route.ts"],
    ["src", "app", "api", "admin", "projects", "route.ts"],
    ["src", "app", "api", "admin", "projects", "[id]", "route.ts"],
    ["src", "app", "api", "admin", "snapshots", "[id]", "route.ts"],
    ["src", "app", "api", "admin", "settings", "route.ts"],
  ];

  for (const segments of mutationRoutes) {
    const src = fs.readFileSync(path.join(process.cwd(), ...segments), "utf8");
    assert.match(
      src,
      /revalidateTag\(PUBLIC_SITE_CONTENT_CACHE_TAG,\s*\{\s*expire:\s*0\s*\}\)/,
      `Expected immediate revalidateTag in ${segments.join("/")}`
    );
  }
});
