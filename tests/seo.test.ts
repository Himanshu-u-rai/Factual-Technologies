import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";
import { buildOrganizationJsonLd, buildWorkCollectionJsonLd, buildServicesCatalogJsonLd, buildServicePillarJsonLd, normalizeSiteUrl } from "../src/lib/seo";
import { DEVELOPMENT_SERVICE_SLUGS, SERVICE_PILLARS } from "../src/lib/seo-pillars";
import {
  DEFAULT_APPROACH,
  DEFAULT_BACK_TO_TOP,
  DEFAULT_CLIENTS_SECTION,
  DEFAULT_DEPTH_CAROUSEL,
  DEFAULT_DESIGN_GALLERY,
  DEFAULT_DRIFT_WALL,
  DEFAULT_ENGAGEMENT_BENEFITS,
  DEFAULT_FAQ_INTRO,
  DEFAULT_FOOTER,
  DEFAULT_LATEST_INSIGHTS,
  DEFAULT_MANIFESTO,
  DEFAULT_NAVBAR,
  DEFAULT_SCROLL_STACK,
  DEFAULT_SERVICES_SHOWCASE,
  DEFAULT_SITE_CONTENT,
  DEFAULT_TESTIMONIALS_SECTION,
  DEFAULT_WORKFLOW_STAGE,
  DEFAULT_WORK_SECTION,
  MASONRY_PRESETS,
  SCROLL_STACK_PRESETS,
  hexToRgba,
  isLightHexColor,
  mergeSiteContent,
  sanitizeBackToTop,
  sanitizeClientsSection,
  sanitizeDepthCarousel,
  sanitizeDesignGallery,
  sanitizeDriftWall,
  sanitizeEngagementBenefits,
  sanitizeFaqIntro,
  sanitizeFooter,
  sanitizeNavbar,
  sanitizeProducts,
  sanitizeScrollStack,
  sanitizeServicePillars,
  sanitizeServicesShowcase,
  sanitizeWorkSection,
} from "../src/lib/site-defaults";
import FooterCustomizer from "../src/components/admin/FooterCustomizer";
import NavbarCustomizer from "../src/components/admin/NavbarCustomizer";
import BackToTop from "../src/components/layout/BackToTop";
import CTABanner from "../src/components/layout/CTABanner";
import Footer from "../src/components/layout/Footer";
import { resolveAdminTab } from "../src/lib/admin-nav";
import DriftWall from "../src/components/ui/DriftWall";
import DriftWallCustomizer from "../src/components/admin/DriftWallCustomizer";
import DesignGalleryCustomizer from "../src/components/admin/DesignGalleryCustomizer";
import DesignShowcase from "../src/components/sections/DesignShowcase";
import DepthCarousel from "../src/components/ui/DepthCarousel";
import DepthCarouselCustomizer from "../src/components/admin/DepthCarouselCustomizer";
import HomeExperienceEditors, {
  TestimonialsSectionSettings,
} from "../src/components/admin/HomeExperienceEditors";
import ScrollStackCustomizer from "../src/components/admin/ScrollStackCustomizer";
import ProductLinks from "../src/components/sections/ProductLinks";
import ScrollStack, { ScrollStackItem } from "../src/components/ui/ScrollStack";
import { allTechs } from "../src/components/ui/TechIcons";
import HomePage from "../src/app/HomeClient";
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
import { ARTICLES_DEC_2026 } from "../src/lib/articles-dec2026";
import { evaluateArticleSeo } from "../src/lib/articles-shared";
import FaqList from "../src/components/ui/FaqList";
import Navbar from "../src/components/layout/Navbar";
import HeroSection from "../src/components/sections/HeroSection";
import WorkflowStage from "../src/components/sections/WorkflowStage";
import CaseStudyDeck from "../src/components/sections/CaseStudyDeck";
import NotFoundPage from "../src/app/not-found";
import { FormAlert, Input, Textarea } from "../src/components/ui/FormControls";
import SpotlightCard from "../src/components/ui/SpotlightCard";
import WorkPage from "../src/app/work/WorkClient";
import ProductsCatalogView from "../src/components/products/ProductsCatalogView";
import ProductDetailView from "../src/components/products/ProductDetailView";
import BlogIndexClient from "../src/app/blog/BlogIndexClient";
import { PRODUCTS } from "../src/lib/products";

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

test("December 2026 tech-news articles meet 100% SEO audit requirements and reference local covers", () => {
  assert.equal(ARTICLES_DEC_2026.length, 10);
  const slugs = new Set<string>();
  for (const art of ARTICLES_DEC_2026) {
    assert.ok(!slugs.has(art.slug), `Duplicate slug: ${art.slug}`);
    slugs.add(art.slug);
    assert.equal(art.status, "published");
    const audit = evaluateArticleSeo({
      title: art.title,
      slug: art.slug,
      focusKeyword: art.focusKeyword,
      metaTitle: art.metaTitle,
      metaDescription: art.metaDescription,
      excerpt: art.excerpt,
      contentMarkdown: art.contentMarkdown,
      coverImageAlt: art.coverImageAlt,
      faqs: art.faqs,
    });
    const failed = audit.checks.filter((c) => !c.passed).map((c) => `${c.id}: ${c.hint}`);
    assert.equal(audit.score, 100, `SEO check failed for ${art.slug}: ${failed.join("; ")}`);
    const assetPath = path.join(process.cwd(), "public", art.coverImage.replace(/^\//, ""));
    assert.ok(fs.existsSync(assetPath), `Missing cover image asset: ${assetPath}`);
  }
});

test("FaqList renders SSR-visible accessible accordion panels without native details elements", () => {
  const html = renderToStaticMarkup(
    createElement(FaqList, {
      faqs: [
        { q: "First question?", a: "First SSR answer visible cleanly." },
        { q: "Second question?", a: "Second SSR answer remains indexable." },
      ],
      surface: "card",
      defaultOpenFirst: true,
    })
  );
  assert.doesNotMatch(html, /<details\b/);
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /First SSR answer visible cleanly\./);
  assert.match(html, /Second SSR answer remains indexable\./);
});

test("Navbar renders customizable top bar and bottom floating capsule dock with Menu trigger", () => {
  const html = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(Navbar)
    )
  );
  assert.match(html, /Book a call/);
  assert.match(html, /background-color:#ffffff/);
  assert.match(html, /border-b/);
  assert.doesNotMatch(html, /Page scroll progress|>0%</);
  assert.match(html, /aria-controls="bottom-dock-menu"/);
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, /Menu/);
  assert.match(html, />Factual</);

  const custom = sanitizeNavbar({
    topBarBg: "not-a-color",
    topCtaHref: "javascript:alert(1)",
    topBarPaddingY: 99,
    dockMaxWidth: 999,
    dockPosition: "invalid" as never,
    dockLabel: "Studio",
    showBottomDock: false,
  });
  assert.equal(custom.topBarBg, "#ffffff");
  assert.equal(custom.topCtaHref, "/contact");
  assert.equal(custom.topBarPaddingY, 24);
  assert.equal(custom.dockMaxWidth, 440);
  assert.equal(custom.dockPosition, "bottom-center");
  assert.equal(custom.dockLabel, "Studio");
  assert.equal(custom.showBottomDock, false);

  const hiddenDockHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: { ...DEFAULT_SITE_CONTENT, navbar: custom } },
      createElement(Navbar)
    )
  );
  assert.doesNotMatch(hiddenDockHtml, /aria-controls="bottom-dock-menu"/);
});

test("HeroSection uses problem-solving copy, supports optional image/video media safely, and omits hologram wave", () => {
  const html = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HeroSection)
    )
  );
  assert.match(html, /We solve/);
  assert.match(html, /overflow-hidden/);
  assert.match(html, /text-center/);
  assert.doesNotMatch(html, /Staff &amp; principal engineers on every project|Working staging builds, zero account layers|Code authored directly in your repositories|Security checks integrated into CI pipelines/);
  assert.doesNotMatch(html, /<img |<video |<canvas /);

  const imgContent = mergeSiteContent({
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      mediaType: "image",
      mediaUrl: "/projects/jewelflows-showcase.png",
      mediaAlt: "JewelFlows POS",
      mediaFit: "fill",
      mediaPosition: "top",
      mediaBgColor: "#0f172a",
      mediaOverlayColor: "#1e3a8a",
      mediaOverlay: 60,
      mediaBlur: 6,
      mediaZoom: 112,
      heroTextTone: "light",
      heroHeight: "tall",
      heroTextAlign: "left",
      heroTextVertical: "bottom",
      headlineColor: "#f8fafc",
      subtitleColor: "#cbd5e1",
      primaryBtnBg: "#2563eb",
      primaryBtnText: "#ffffff",
      secondaryBtnBg: "#0f172a",
      secondaryBtnText: "#e2e8f0",
      secondaryBtnBorder: "#64748b",
    },
  });
  const imgHtml = renderToStaticMarkup(
    createElement(SiteContentProvider, { content: imgContent }, createElement(HeroSection))
  );
  assert.match(imgHtml, /<img[^>]+src="\/projects\/jewelflows-showcase\.png"/);
  assert.match(imgHtml, /object-fill/);
  assert.match(imgHtml, /object-top/);
  assert.match(imgHtml, /opacity:0\.6/);
  assert.match(imgHtml, /blur\(6px\)/);
  assert.match(imgHtml, /scale\(1\.12\)/);
  assert.match(imgHtml, /lg:min-h-\[92vh\]/);
  assert.match(imgHtml, /color:#f8fafc/);
  assert.match(imgHtml, /background-color:#2563eb/);
  assert.match(imgHtml, /border-color:#64748b/);
  assert.match(imgHtml, /justify-end/);
  assert.match(imgHtml, /items-start text-left/);
  assert.match(imgHtml, /alt="JewelFlows POS"/);

  const blocked = mergeSiteContent({
    hero: {
      ...DEFAULT_SITE_CONTENT.hero,
      mediaType: "video",
      mediaUrl: "javascript:alert(1)",
      mediaBgColor: "not-a-color",
      mediaOverlayColor: "bad",
      mediaOverlay: 999,
      mediaBlur: 99,
      mediaZoom: 999,
      heroTextTone: "invalid" as never,
      heroHeight: "invalid" as never,
      heroTextAlign: "invalid" as never,
      heroTextVertical: "invalid" as never,
      headlineColor: "red",
      primaryBtnBg: "url(x)",
      primaryCtaLink: "javascript:alert(1)",
      secondaryCtaLink: "data:text/html,<script>alert(1)</script>",
    },
  });
  assert.equal(blocked.hero.mediaUrl, "");
  assert.equal(blocked.hero.primaryCtaLink, "/contact");
  assert.equal(blocked.hero.secondaryCtaLink, "/work");
  assert.equal(blocked.hero.mediaBgColor, "#ffffff");
  assert.equal(blocked.hero.mediaOverlayColor, "#060913");
  assert.equal(blocked.hero.mediaOverlay, 85);
  assert.equal(blocked.hero.mediaBlur, 16);
  assert.equal(blocked.hero.mediaZoom, 140);
  assert.equal(blocked.hero.heroTextTone, "auto");
  assert.equal(blocked.hero.heroHeight, "standard");
  assert.equal(blocked.hero.heroTextAlign, "center");
  assert.equal(blocked.hero.heroTextVertical, "center");
  assert.equal(blocked.hero.headlineColor, "");
  assert.equal(blocked.hero.primaryBtnBg, "");
});

test("DepthCarousel config clamps out-of-range inputs and renders SSR product links and 19 admin controls", () => {
  const clamped = mergeSiteContent({
    depthCarousel: {
      ...DEFAULT_DEPTH_CAROUSEL,
      cardWidth: 999,
      cardHeight: 50,
      depth: 1000,
      tilt: 120,
      blur: 40,
      tint: "javascript:alert(1)",
      ease: "invalid" as never,
      tiltDirection: "invalid" as never,
    },
  });
  assert.equal(clamped.depthCarousel?.cardWidth, 640);
  assert.equal(clamped.depthCarousel?.cardHeight, 220);
  assert.equal(clamped.depthCarousel?.depth, 420);
  assert.equal(clamped.depthCarousel?.tilt, 60);
  assert.equal(clamped.depthCarousel?.blur, 16);
  assert.equal(clamped.depthCarousel?.tint, DEFAULT_DEPTH_CAROUSEL.tint);
  assert.equal(clamped.depthCarousel?.ease, "power3.out");
  assert.equal(clamped.depthCarousel?.tiltDirection, "right");

  const carouselHtml = renderToStaticMarkup(
    createElement(DepthCarousel, {
      items: [
        {
          id: "p-1",
          image: "/projects/regulatory-search.jpg",
          title: "Regulatory & Technical Knowledge Search",
          subtitle: "AI · 1.8s median lookup",
          href: "/work/regulatory-search",
        },
      ],
      ...DEFAULT_DEPTH_CAROUSEL,
    })
  );
  assert.match(carouselHtml, /ft-depth-carousel/);
  assert.match(carouselHtml, /aria-label="Regulatory &amp; Technical Knowledge Search"/);
  assert.doesNotMatch(carouselHtml, /href="\/work\/regulatory-search"/);
  assert.doesNotMatch(carouselHtml, />Open<\/a>/);

  const customizerHtml = renderToStaticMarkup(
    createElement(DepthCarouselCustomizer, {
      config: DEFAULT_DEPTH_CAROUSEL,
      onChange: () => {},
      onReset: () => {},
    })
  );
  assert.ok(customizerHtml.includes('id="depth-carousel-customizer"'));
  for (const label of [
    "Depth Tint",
    "Card Width",
    "Card Height",
    "Corner Radius",
    "Depth",
    "Spread",
    "Tilt",
    "Tilt Direction",
    "Perspective",
    "Visible Cards",
    "Falloff",
    "Blur",
    "Duration",
    "Ease",
    "Autoplay",
    "Autoplay Delay",
    "Loop",
    "Controls",
    "Indicators",
    "Reset Depth Carousel",
  ]) {
    assert.ok(customizerHtml.includes(label), `Missing admin customizer control: ${label}`);
  }

  const productSectionHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(ProductLinks, { variant: "showcase" })
    )
  );
  assert.match(productSectionHtml, /Software Products Built In-House/);
  assert.match(productSectionHtml, /ft-depth-carousel/);
  assert.match(productSectionHtml, /ft-product-detail-enter/);
  assert.match(productSectionHtml, /href="\/products\/sancharone"/);
  assert.match(productSectionHtml, /Explore SancharOne/);
  assert.doesNotMatch(productSectionHtml, /role="tablist"/);
  assert.doesNotMatch(productSectionHtml, /01 \/ 03/);
  assert.doesNotMatch(productSectionHtml, /ft-depth-carousel__arrow/);
  assert.doesNotMatch(productSectionHtml, /ft-depth-carousel__dots/);

  const stackHtml = renderToStaticMarkup(
    createElement(
      ScrollStack,
      { useWindowScroll: true, smoothScroll: false },
      createElement(ScrollStackItem, { key: "s1" }, createElement("h3", null, "Digital Product Engineering")),
      createElement(ScrollStackItem, { key: "s2" }, createElement("h3", null, "AI Systems & Automation"))
    )
  );
  assert.match(stackHtml, /data-stack-slot/);
  assert.match(stackHtml, /sticky/);
  assert.match(stackHtml, /Digital Product Engineering/);
  assert.match(stackHtml, /AI Systems &amp; Automation/);

  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  assert.doesNotMatch(homeHtml, /Direct build tracks/);
  assert.match(homeHtml, /id="work"/);
  assert.match(homeHtml, /perspective:\s*1200px/);
  for (const href of [
    "/services/digital-product-engineering",
    "/services/ai-systems-automation",
    "/services/cloud-infrastructure-data",
    "/services/website-development",
    "/services/custom-software-development",
    "/services/saas-development",
  ]) {
    assert.ok(homeHtml.includes(`href="${href}"`), `Missing service card link: ${href}`);
  }
});

test("ScrollStack config clamps out-of-range inputs and renders all 14 admin customizer controls", () => {
  assert.equal(Object.keys(SCROLL_STACK_PRESETS).length, 5);
  const clamped = mergeSiteContent({
    scrollStack: {
      ...DEFAULT_SCROLL_STACK,
      preset: "bad" as never,
      itemDistance: 999,
      stackPositionPct: -5,
      baseScale: 0.1,
      dimAmount: 5,
      blurAmount: 40,
      cardHeight: 1000,
    },
  });
  assert.equal(clamped.scrollStack?.preset, "stack");
  assert.equal(clamped.scrollStack?.itemDistance, 200);
  assert.equal(clamped.scrollStack?.stackPositionPct, 0);
  assert.equal(clamped.scrollStack?.baseScale, 0.5);
  assert.equal(clamped.scrollStack?.dimAmount, 0.6);
  assert.equal(clamped.scrollStack?.blurAmount, 8);
  assert.equal(clamped.scrollStack?.cardHeight, 360);

  const stackCustomizerHtml = renderToStaticMarkup(
    createElement(ScrollStackCustomizer, {
      config: DEFAULT_SCROLL_STACK,
      onChange: () => {},
      onReset: () => {},
    })
  );
  for (const label of [
    "Preset",
    "Item Distance",
    "Stack Distance",
    "Stack Position",
    "Item Scale",
    "Base Scale",
    "Dim",
    "Blur",
    "Tilt",
    "Rotation",
    "Hold Distance",
    "Card Height",
    "Smooth Scroll",
    "Snap",
  ]) {
    assert.ok(stackCustomizerHtml.includes(label), `Missing ScrollStack customizer control: ${label}`);
  }
});

test("DriftWall clamps out-of-range config, renders all 24 tech stack tiles on home, and renders all 20 admin customizer controls", () => {
  const clamped = mergeSiteContent({
    driftWall: {
      ...DEFAULT_DRIFT_WALL,
      overlayColor: "not-a-hex",
      columns: 99,
      tileWidth: 40,
      tileHeight: 999,
      direction: "down",
      speed: -5,
      dim: 0.01,
    },
  });
  assert.equal(clamped.driftWall?.overlayColor, DEFAULT_DRIFT_WALL.overlayColor);
  assert.equal(clamped.driftWall?.columns, 8);
  assert.equal(clamped.driftWall?.tileWidth, 120);
  assert.equal(clamped.driftWall?.tileHeight, 220);
  assert.equal(clamped.driftWall?.direction, "down");
  assert.equal(clamped.driftWall?.speed, 0);
  assert.equal(clamped.driftWall?.dim, 0.15);

  const driftWallHtml = renderToStaticMarkup(
    createElement(DriftWall, {
      items: [{ title: "React", subtitle: "Frontend" }],
      ...DEFAULT_DRIFT_WALL,
    })
  );
  assert.ok(driftWallHtml.includes("ft-drift-wall"));
  assert.ok(driftWallHtml.includes("React"));

  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  assert.ok(homeHtml.includes("ft-drift-wall"), "HomePage missing DriftWall section");
  for (const tech of allTechs) {
    assert.ok(homeHtml.includes(tech.name), `HomePage DriftWall missing tech tile: ${tech.name}`);
  }

  const wallCustomizerHtml = renderToStaticMarkup(
    createElement(DriftWallCustomizer, {
      config: DEFAULT_DRIFT_WALL,
      onChange: () => {},
      onReset: () => {},
    })
  );
  for (const label of [
    "Overlay",
    "Direction",
    "Columns",
    "Tile Width",
    "Tile Height",
    "Gap",
    "Radius",
    "Speed",
    "Variance",
    "Tilt",
    "Turn",
    "Roll",
    "Perspective",
    "Depth",
    "Parallax",
    "Lift",
    "Fade",
    "Dim",
    "Pause on Hover",
    "Grayscale",
  ]) {
    assert.ok(wallCustomizerHtml.includes(label), `Missing DriftWall customizer control: ${label}`);
  }
});

test("Orbix-inspired homepage sections sanitize inputs, render in HomePage SSR, respect enabled flags, and expose Admin editors", () => {
  const normalized = mergeSiteContent({
    manifesto: {
      ...DEFAULT_MANIFESTO,
      pinScrollHeightVh: 999,
      statement: "Engineered systems.",
    },
    approach: {
      ...DEFAULT_APPROACH,
      trackScrollVh: 50,
    },
    workflowStage: {
      ...DEFAULT_WORKFLOW_STAGE,
      pinScrollVh: 320,
    },
    workSection: {
      ...DEFAULT_WORK_SECTION,
      trackScrollPerCardVh: 220,
      ctaHref: "javascript:alert(1)",
    },
    testimonialsSection: {
      ...DEFAULT_TESTIMONIALS_SECTION,
      autoplayIntervalSec: 99,
    },
    engagementBenefits: {
      ...DEFAULT_ENGAGEMENT_BENEFITS,
      ctaHref: "javascript:alert(1)",
    },
    latestInsights: {
      ...DEFAULT_LATEST_INSIGHTS,
      maxCount: 1,
    },
    faqIntro: {
      ...DEFAULT_FAQ_INTRO,
      ctaHref: "javascript:evil()",
    },
  });

  assert.equal(normalized.manifesto?.pinScrollHeightVh, 240);
  assert.equal(normalized.approach?.trackScrollVh, 240);
  assert.equal(normalized.workSection?.trackScrollPerCardVh, 120);
  assert.equal(normalized.workSection?.ctaHref, DEFAULT_WORK_SECTION.ctaHref);
  assert.equal(normalized.testimonialsSection?.autoplayIntervalSec, 15);
  assert.equal(normalized.engagementBenefits?.ctaHref, DEFAULT_ENGAGEMENT_BENEFITS.ctaHref);
  assert.equal(normalized.latestInsights?.maxCount, 3);
  assert.equal(normalized.faqIntro?.ctaHref, DEFAULT_FAQ_INTRO.ctaHref);

  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  for (const idAttr of [
    'id="manifesto"',
    'id="approach"',
    'id="workflow"',
    'id="work"',
    'id="testimonials"',
    'id="engagement-model"',
    'id="insights"',
    'id="faq"',
  ]) {
    assert.ok(homeHtml.includes(idAttr), `Missing homepage section ${idAttr}`);
  }
  assert.ok(homeHtml.includes("View all case studies"), "Missing CaseStudyDeck header CTA");
  assert.ok(homeHtml.includes("Read case study"), "Missing CaseStudyDeck card CTA");
  assert.ok(
    homeHtml.includes("Regulatory &amp; Technical Knowledge Search"),
    "Missing featured project title in CaseStudyDeck SSR"
  );
  assert.ok(
    homeHtml.includes("Institutional Portfolio Reporting Portal"),
    "Missing second featured project title in CaseStudyDeck SSR"
  );
  assert.ok(homeHtml.includes("Book an Intro Call"), "Missing FAQ Intro Call Card");
  assert.ok(homeHtml.includes("Hannah Morales"), "Missing default testimonial spotlight");
  assert.ok(homeHtml.includes("Discover &amp; Scope"), "Missing WorkflowStage first tab content");

  const disabledContent = mergeSiteContent({
    manifesto: { ...DEFAULT_MANIFESTO, enabled: false },
    approach: { ...DEFAULT_APPROACH, enabled: false },
    workflowStage: { ...DEFAULT_WORKFLOW_STAGE, enabled: false },
    workSection: { ...DEFAULT_WORK_SECTION, enabled: false },
    testimonialsSection: { ...DEFAULT_TESTIMONIALS_SECTION, enabled: false },
    engagementBenefits: { ...DEFAULT_ENGAGEMENT_BENEFITS, enabled: false },
    latestInsights: { ...DEFAULT_LATEST_INSIGHTS, enabled: false },
    faqIntro: { ...DEFAULT_FAQ_INTRO, showIntroCard: false },
  });
  const disabledHomeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: disabledContent },
      createElement(HomePage)
    )
  );
  for (const idAttr of [
    'id="manifesto"',
    'id="approach"',
    'id="workflow"',
    'id="work"',
    'id="testimonials"',
    'id="engagement-model"',
    'id="insights"',
  ]) {
    assert.ok(!disabledHomeHtml.includes(idAttr), `Disabled section still rendered: ${idAttr}`);
  }
  assert.ok(!disabledHomeHtml.includes("Book an Intro Call"), "Disabled Intro Call card still rendered");

  const editorsHtml = renderToStaticMarkup(
    createElement(
      "div",
      null,
      createElement(HomeExperienceEditors, {
        manifesto: DEFAULT_MANIFESTO,
        onChangeManifesto: () => {},
        onResetManifesto: () => {},
        approach: DEFAULT_APPROACH,
        onChangeApproach: () => {},
        onResetApproach: () => {},
        workflowStage: DEFAULT_WORKFLOW_STAGE,
        onChangeWorkflowStage: () => {},
        onResetWorkflowStage: () => {},
        workSection: DEFAULT_WORK_SECTION,
        onChangeWorkSection: () => {},
        onResetWorkSection: () => {},
        engagementBenefits: DEFAULT_ENGAGEMENT_BENEFITS,
        onChangeEngagementBenefits: () => {},
        onResetEngagementBenefits: () => {},
        latestInsights: DEFAULT_LATEST_INSIGHTS,
        onChangeLatestInsights: () => {},
        onResetLatestInsights: () => {},
        faqIntro: DEFAULT_FAQ_INTRO,
        onChangeFaqIntro: () => {},
        onResetFaqIntro: () => {},
      }),
      createElement(TestimonialsSectionSettings, {
        config: DEFAULT_TESTIMONIALS_SECTION,
        onChange: () => {},
        onReset: () => {},
      })
    )
  );

  for (const editorId of [
    "manifesto-customizer",
    "approach-customizer",
    "workflow-customizer",
    "work-deck-customizer",
    "engagement-customizer",
    "insights-customizer",
    "faq-intro-customizer",
    "Testimonials Carousel Display Settings",
  ]) {
    assert.ok(editorsHtml.includes(editorId), `Missing Admin editor control: ${editorId}`);
  }
  assert.ok(editorsHtml.includes('href="/admin/projects"'), "Missing link to /admin/projects in work-deck-customizer");
});

test("sanitizeWorkSection and CaseStudyDeck handle clamping, metric parsing, and empty projects cleanly", () => {
  const minClamped = sanitizeWorkSection({
    trackScrollPerCardVh: 12,
    headline: "   ",
    cardCtaText: "",
    ctaHref: "data:text/html,xss",
  });
  assert.equal(minClamped.trackScrollPerCardVh, 50);
  assert.equal(minClamped.headline, DEFAULT_WORK_SECTION.headline);
  assert.equal(minClamped.cardCtaText, DEFAULT_WORK_SECTION.cardCtaText);
  assert.equal(minClamped.ctaHref, DEFAULT_WORK_SECTION.ctaHref);

  const customDeckHtml = renderToStaticMarkup(
    createElement(CaseStudyDeck, {
      config: {
        ...DEFAULT_WORK_SECTION,
        ctaText: "Explore all deployments",
        ctaHref: "/work?category=ai",
        cardCtaText: "Inspect architecture",
      },
      projects: [
        {
          id: "proj-custom-1",
          title: "Real-Time Ledger Sync",
          category: "cloud",
          metrics: "-48% P99 Replication Latency",
          description: "Partitioned Kafka ingestion across two cloud regions.",
          tags: ["Kafka", "AWS", "Terraform"],
          image: "/projects/cloud-pipeline.jpg",
          featuredOnHome: true,
        },
      ],
    })
  );
  assert.ok(customDeckHtml.includes("Explore all deployments"));
  assert.ok(customDeckHtml.includes('href="/work?category=ai"'));
  assert.ok(customDeckHtml.includes("Inspect architecture"));
  assert.ok(customDeckHtml.includes("-48%"));
  assert.ok(customDeckHtml.includes("P99 Replication Latency"));
  assert.ok(customDeckHtml.includes("Cloud &amp; DevOps"));

  const emptyDeckHtml = renderToStaticMarkup(
    createElement(CaseStudyDeck, {
      config: DEFAULT_WORK_SECTION,
      projects: [],
    })
  );
  assert.equal(emptyDeckHtml, "");
});

test("WorkflowStage defaults showcase AI tools and render real brand SVG paths without Sparkles fallback", () => {
  const expectedToolsByTab = [
    { tabLabel: "Discover", tools: ["Claude", "OpenAI", "Perplexity", "PostgreSQL"] },
    { tabLabel: "Architect", tools: ["Figma", "Claude", "Gemini", "Next.js"] },
    { tabLabel: "Build", tools: ["Cursor", "Claude Code", "Supabase", "Shadcn / UI"] },
    { tabLabel: "Optimize", tools: ["OpenAI", "LangChain", "Hugging Face", "Datadog"] },
  ];

  assert.equal(DEFAULT_WORKFLOW_STAGE.tabs.length, expectedToolsByTab.length);
  expectedToolsByTab.forEach(({ tabLabel, tools }, idx) => {
    const tab = DEFAULT_WORKFLOW_STAGE.tabs[idx];
    assert.equal(tab.tabLabel, tabLabel);
    assert.deepEqual(tab.tools, tools);

    const tabHtml = renderToStaticMarkup(
      createElement(WorkflowStage, {
        config: {
          ...DEFAULT_WORKFLOW_STAGE,
          tabs: [tab],
        },
      })
    );

    assert.ok(!tabHtml.includes("lucide-sparkles"), `Fallback Sparkles rendered in tab ${tabLabel}`);
    assert.ok(!tabHtml.includes("<img"), `Unexpected <img> tag rendered in tab ${tabLabel}`);

    for (const tool of tools) {
      assert.ok(tabHtml.includes(tool), `Missing tool badge "${tool}" in tab ${tabLabel}`);
      const badgePattern = new RegExp(
        `<span[^>]*style="color:[^"]+"[^>]*><svg[^>]*>.*?<path[^>]*d="[^"]+".*?</svg></span><span>${tool.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</span>`
      );
      assert.match(tabHtml, badgePattern, `Tool "${tool}" in tab ${tabLabel} did not render a tinted brand SVG path`);
    }
  });

  const allAiCraftTools = [
    "Claude",
    "Claude Code",
    "Anthropic",
    "OpenAI",
    "ChatGPT",
    "Gemini",
    "Perplexity",
    "Cursor",
    "GitHub Copilot",
    "Figma",
    "Supabase",
    "Shadcn / UI",
    "Vercel",
    "LangChain",
    "Hugging Face",
  ];
  const allBrandsHtml = renderToStaticMarkup(
    createElement(WorkflowStage, {
      config: {
        ...DEFAULT_WORKFLOW_STAGE,
        tabs: [
          {
            ...DEFAULT_WORKFLOW_STAGE.tabs[0],
            tools: allAiCraftTools,
          },
        ],
      },
    })
  );

  assert.ok(!allBrandsHtml.includes("lucide-sparkles"), "Named AI/craft tool fell back to Sparkles");
  assert.ok(!allBrandsHtml.includes("<img"), "Unexpected <img> tag in AI/craft tool badges");
  for (const tool of allAiCraftTools) {
    assert.ok(allBrandsHtml.includes(`<span>${tool}</span>`), `Missing rendered badge for ${tool}`);
  }

  const unmappedHtml = renderToStaticMarkup(
    createElement(WorkflowStage, {
      config: {
        ...DEFAULT_WORKFLOW_STAGE,
        tabs: [
          {
            ...DEFAULT_WORKFLOW_STAGE.tabs[0],
            tools: ["UnmappedInternalTool"],
          },
        ],
      },
    })
  );
  assert.ok(
    !unmappedHtml.includes("lucide-sparkles") &&
      unmappedHtml.includes('class="w-3.5 h-3.5 text-blue-600 shrink-0"') &&
      unmappedHtml.includes("UnmappedInternalTool"),
    "Unmapped tool should fall back to Terminal icon without Sparkles"
  );
});

test("DesignShowcase Masonry defaults, sanitizer bounds, homepage SSR & 17-control admin customizer", () => {
  assert.equal(Object.keys(MASONRY_PRESETS).length, 6);
  assert.equal(DEFAULT_DESIGN_GALLERY.items.length, 8);

  const upgradedLegacyGallery = sanitizeDesignGallery({
    items: [
      {
        id: "dg-1",
        img: "/projects/jewelflows-showcase.png",
        width: 620,
        height: 410,
        title: "JewelFlows ERP Suite",
        description: "Legacy",
      },
      {
        id: "dg-9",
        img: "/products/demo-2026-12-02/jewelflows-saved-draft.jpg",
        width: 560,
        height: 420,
        title: "Legacy duplicate",
        description: "Legacy",
      },
    ],
  });
  assert.equal(upgradedLegacyGallery.items.length, 8);
  assert.equal(upgradedLegacyGallery.items[0]?.img, "/design-work/dg-1.jpg");

  const customGallery = sanitizeDesignGallery({
    items: [
      {
        id: "dg-1",
        img: "/projects/jewelflows-showcase.png",
        width: 620,
        height: 410,
        title: "JewelFlows ERP Suite",
        description: "Legacy",
      },
      {
        id: "custom-1",
        img: "/uploads/custom-shot.jpg",
        width: 600,
        height: 400,
        title: "Custom",
        description: "Keep custom",
      },
    ],
  });
  assert.equal(customGallery.items[0]?.img, "/design-work/dg-1.jpg");
  assert.equal(customGallery.items[1]?.img, "/uploads/custom-shot.jpg");

  // Check sanitizer clamps out-of-range numerics and strips dangerous javascript: URIs
  const sanitized = sanitizeDesignGallery({
    columnWidth: 999,
    gap: -10,
    radius: 200,
    stagger: 5,
    duration: 99,
    bounce: -2,
    parallax: 3,
    items: [
      {
        id: "unsafe-1",
        img: "javascript:alert(1)",
        width: 20,
        height: 9999,
        title: "Unsafe Shot",
        description: "Test",
        url: "javascript:void(0)",
      },
    ],
  });
  assert.equal(sanitized.columnWidth, 400);
  assert.equal(sanitized.gap, 0);
  assert.equal(sanitized.radius, 32);
  assert.equal(sanitized.stagger, 0.2);
  assert.equal(sanitized.duration, 1.5);
  assert.equal(sanitized.bounce, 0);
  assert.equal(sanitized.parallax, 1);
  assert.equal(sanitized.items[0]?.img, DEFAULT_DESIGN_GALLERY.items[0].img);
  assert.equal(sanitized.items[0]?.url, "/work");
  assert.equal(sanitized.items[0]?.width, 180);
  assert.equal(sanitized.items[0]?.height, 1600);

  // Homepage SSR renders #design-work with Masonry gallery & product shots
  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  assert.ok(homeHtml.includes('id="design-work"'));
  assert.ok(homeHtml.includes("Latest Design Work"));
  assert.ok(homeHtml.includes("JewelFlows ERP Suite"));
  assert.ok(homeHtml.includes("SancharOne Dispatch Portal"));
  assert.ok(homeHtml.includes("RestroOne Kitchen Display"));
  assert.ok(homeHtml.includes("ft-masonry"));

  // Disabled gallery renders empty cleanly
  const disabledHtml = renderToStaticMarkup(
    createElement(DesignShowcase, {
      config: { ...DEFAULT_DESIGN_GALLERY, enabled: false },
    })
  );
  assert.equal(disabledHtml, "");

  // Admin customizer exposes all 17 ReactBits Masonry controls
  const adminHtml = renderToStaticMarkup(
    createElement(DesignGalleryCustomizer, {
      config: DEFAULT_DESIGN_GALLERY,
      onChange: () => {},
      onReset: () => {},
    })
  );
  assert.ok(adminHtml.includes('id="design-gallery-customizer"'));
  for (const label of [
    "Preset",
    "Columns",
    "Animate From",
    "Hover Effect",
    "Captions",
    "Column Width",
    "Gap",
    "Radius",
    "Stagger",
    "Duration",
    "Bounce",
    "Parallax",
    "Blur to Focus",
    "Focus on Hover",
    "Lightbox",
    "Draggable",
    "Reveal on Scroll",
    "Add Shot",
  ]) {
    assert.ok(adminHtml.includes(label), `Missing admin customizer control label: ${label}`);
  }
});

test("EngagementBenefits AgentRelay config, sanitizer bounds, homepage SSR & admin customizer controls", () => {
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.width, 500);
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.spacing, 40);
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.duration, 1120);
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.showTasks, true);
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.colored, true);
  assert.equal(DEFAULT_ENGAGEMENT_BENEFITS.disabled, false);

  const sanitized = sanitizeEngagementBenefits({
    width: 999,
    spacing: 120,
    duration: 9999,
    items: [
      {
        id: "eb-test",
        title: "Pillar Test",
        task: "Short task",
        description: "Full description copy",
        icon: "calendar",
        color: "javascript:alert(1)",
      },
    ],
  });
  assert.equal(sanitized.width, 500);
  assert.equal(sanitized.spacing, 40);
  assert.equal(sanitized.duration, 2000);
  assert.equal(sanitized.items[0]?.color, DEFAULT_ENGAGEMENT_BENEFITS.items[0].color);

  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  assert.ok(homeHtml.includes('id="engagement-model"'));
  assert.ok(homeHtml.includes("ft-agent-relay"));
  assert.ok(homeHtml.includes("Clear Milestone Billing"));
  assert.ok(homeHtml.includes("Fixed-scope milestones"));
  assert.ok(homeHtml.includes("width:500px"));

  const adminHtml = renderToStaticMarkup(
    createElement(HomeExperienceEditors, {
      manifesto: DEFAULT_MANIFESTO,
      onChangeManifesto: () => {},
      onResetManifesto: () => {},
      approach: DEFAULT_APPROACH,
      onChangeApproach: () => {},
      onResetApproach: () => {},
      workflowStage: DEFAULT_WORKFLOW_STAGE,
      onChangeWorkflowStage: () => {},
      onResetWorkflowStage: () => {},
      workSection: DEFAULT_WORK_SECTION,
      onChangeWorkSection: () => {},
      onResetWorkSection: () => {},
      engagementBenefits: DEFAULT_ENGAGEMENT_BENEFITS,
      onChangeEngagementBenefits: () => {},
      onResetEngagementBenefits: () => {},
      latestInsights: DEFAULT_LATEST_INSIGHTS,
      onChangeLatestInsights: () => {},
      onResetLatestInsights: () => {},
      faqIntro: DEFAULT_FAQ_INTRO,
      onChangeFaqIntro: () => {},
      onResetFaqIntro: () => {},
    })
  );
  for (const label of ["Relay Hub Label", "Width", "Spacing", "Duration", "Show Tasks", "Colored", "Disabled"]) {
    assert.ok(adminHtml.includes(label), `Missing AgentRelay control label: ${label}`);
  }
});

test("ServicesClient SSR renders plain-English core services and omits optional empty sections", () => {
  const defaultHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(ServicesClient)
    )
  );

  for (const expectedFragment of [
    "We build websites, software, SaaS, AI tools, and cloud systems.",
    "Discovery &amp; proof of concept",
    'id="core-services"',
    "What we build",
    'href="/services/website-development"',
    'href="/services/custom-software-development"',
    'href="/services/saas-development"',
    'href="/services/digital-product-engineering"',
    'href="/services/ai-systems-automation"',
    'href="/services/cloud-infrastructure-data"',
    "How projects work",
    "Scope &amp; Architecture Review",
    'id="faq"',
    "How do you handle intellectual property",
    "Book an Intro Call",
  ]) {
    assert.ok(
      defaultHtml.includes(expectedFragment),
      `Missing expected ServicesClient SSR fragment: ${expectedFragment}`
    );
  }

  const emptyCollectionsContent = mergeSiteContent({
    servicesPage: [
      {
        ...DEFAULT_SITE_CONTENT.servicesPage[0],
        metrics: [],
        strategicPillars: [],
        processSteps: [],
        faqs: [],
      },
    ],
    projects: [],
  });

  const emptyHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: emptyCollectionsContent },
      createElement(ServicesClient)
    )
  );

  for (const omittedFragment of [
    "Discovery &amp; proof of concept",
    "Production release cadence",
    "How projects work",
    "Scope &amp; Architecture Review",
    'id="faq"',
    "How do you handle intellectual property",
    "Book an Intro Call",
  ]) {
    assert.ok(
      !emptyHtml.includes(omittedFragment),
      `Empty services sections still rendered omitted fragment: ${omittedFragment}`
    );
  }

  for (const preservedFragment of [
    "We build websites, software, SaaS, AI tools, and cloud systems.",
    'id="core-services"',
    'href="/services/website-development"',
    'href="/services/custom-software-development"',
    'href="/services/saas-development"',
    'href="/services/digital-product-engineering"',
    'href="/services/ai-systems-automation"',
    'href="/services/cloud-infrastructure-data"',
  ]) {
    assert.ok(
      emptyHtml.includes(preservedFragment),
      `Empty services render omitted core fragment: ${preservedFragment}`
    );
  }
});

test("Custom 404 NotFoundPage and unified FormControls / SpotlightCard render cleanly in SSR", () => {
  const notFoundHtml = renderToStaticMarkup(createElement(NotFoundPage));
  for (const expected of [
    "404 · Page not found",
    "This page moved or",
    'href="/"',
    'href="/contact"',
    'href="/services"',
    'href="/work"',
    'href="/products"',
    'href="/blog"',
  ]) {
    assert.ok(notFoundHtml.includes(expected), `NotFoundPage missing fragment: ${expected}`);
  }

  const controlsHtml = renderToStaticMarkup(
    createElement(
      SpotlightCard,
      { className: "p-4" },
      createElement(Input, { name: "testInput", hasError: true, defaultValue: "" }),
      createElement(Textarea, { name: "testArea", defaultValue: "" }),
      createElement(FormAlert, { variant: "error", title: "Validation error" }, "Invalid email")
    )
  );
  assert.ok(controlsHtml.includes("border-rose-400"), "Input missing shared error styling");
  assert.ok(controlsHtml.includes('role="alert"'), "FormAlert error missing alert role");
  assert.ok(controlsHtml.includes("Validation error"), "FormAlert missing title");
});

test("hexToRgba clamps values and RootLayout omits global mesh backdrop", () => {
  assert.equal(hexToRgba("#0af", 0.5), "rgba(0, 170, 255, 0.5)");
  assert.equal(hexToRgba("#2563eb", 0.08), "rgba(37, 99, 235, 0.08)");
  assert.equal(hexToRgba("#2563eb80", 1), "rgba(37, 99, 235, 0.502)");
  assert.equal(hexToRgba("#2563ebff", 0.25), "rgba(37, 99, 235, 0.25)");
  assert.equal(hexToRgba("bad", 2), "rgba(148, 163, 184, 1)");
  assert.equal(hexToRgba("#000", -1), "rgba(0, 0, 0, 0)");

  const layoutSource = fs.readFileSync(path.join(process.cwd(), "src", "app", "layout.tsx"), "utf8");
  assert.doesNotMatch(layoutSource, /SiteBoxGrid/);
  assert.match(layoutSource, /<main className="flex-1 w-full">/);
});

test("WorkPage renders simple flat case study cards without flip or tilt controls", () => {
  const workHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(WorkPage)
    )
  );
  assert.match(workHtml, /Architecture breakdown/);
  assert.doesNotMatch(workHtml, /Flip to front|data-no-flip|--tc-parallax/);
});

test("globals.css unifies sans, display, mono, and serif tokens onto the single Inter Tight font family", () => {
  const globalsCss = fs.readFileSync(
    path.join(process.cwd(), "src/app/globals.css"),
    "utf8"
  );
  assert.match(globalsCss, /--font-sans:\s*var\(--font-orbix\)/);
  assert.match(globalsCss, /--font-display:\s*var\(--font-orbix\)/);
  assert.match(globalsCss, /--font-mono:\s*var\(--font-orbix\)/);
  assert.match(globalsCss, /--font-serif:\s*var\(--font-orbix\)/);
  assert.match(globalsCss, /@layer base\s*\{[\s\S]*h1,\s*h2/);
  assert.match(globalsCss, /scroll-padding-top:\s*6rem/);
  assert.match(globalsCss, /font-variant-numeric:\s*tabular-nums/);
  assert.doesNotMatch(globalsCss, /cubic-bezier\(0\.15,\s*0\.8,\s*0\.2,\s*1\.3\)/);
  assert.doesNotMatch(globalsCss, /@keyframes ftMeshDriftA/);
});

test("Unslop passes keep #anchor links valid, omit empty blog tabs, avoid 4-col orphan grids, and drop stylistic tells", () => {
  const productsHtml = renderToStaticMarkup(
    createElement(ProductsCatalogView, { products: PRODUCTS })
  );
  assert.match(productsHtml, /href="#suite-comparison"/);
  assert.match(productsHtml, /href="#suite-showcase"/);
  assert.doesNotMatch(productsHtml, /\bfont-bold\b/);
  assert.doesNotMatch(productsHtml, /\buppercase tracking-wider\b/);

  const blogHtml = renderToStaticMarkup(
    createElement(BlogIndexClient, { articles: ARTICLES_DEC_2026 })
  );
  assert.match(blogHtml, /placeholder="Search guides"/);
  assert.doesNotMatch(blogHtml, /Engineering Culture/);
  assert.doesNotMatch(blogHtml, /xl:grid-cols-4/);
  assert.doesNotMatch(blogHtml, /\bfont-bold\b/);
  assert.doesNotMatch(blogHtml, /group-hover:scale/);

  assert.doesNotMatch(DEFAULT_ENGAGEMENT_BENEFITS.headline, /Seamlessly/);
  assert.doesNotMatch(DEFAULT_ENGAGEMENT_BENEFITS.gradientHighlight, /Seamlessly/);
  const upgraded = sanitizeEngagementBenefits({
    headline: "Predictable Engineering Support as You Scale, Seamlessly",
    gradientHighlight: "Scale, Seamlessly",
    items: [
      { id: "a", title: "A", task: "T", description: "D", icon: "calendar", color: "#0d9488" },
      { id: "b", title: "B", task: "T", description: "D", icon: "bolt", color: "#7c3aed" },
      { id: "c", title: "C", task: "T", description: "D", icon: "shield", color: "#ea580c" },
    ],
  });
  assert.equal(upgraded.headline, "Predictable Engineering Support as You Scale");
  assert.equal(upgraded.gradientHighlight, "as You Scale");
  assert.deepEqual(
    upgraded.items.map((item) => item.color),
    ["#0f172a", "#334155", "#1e293b"]
  );

  for (const relPath of [
    "src/components/sections/TestimonialsCarousel.tsx",
    "src/components/sections/WorkflowStage.tsx",
    "src/components/ui/TechIcons.tsx",
  ]) {
    const fileSrc = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
    assert.doesNotMatch(
      fileSrc,
      /\b(sky|amber|emerald|rose|indigo|violet|teal|cyan|orange)-[0-9]{2,3}\b/,
      `${relPath} should stay on slate + cobalt blue palette`
    );
  }

  const consentSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/legal/ConsentBanner.tsx"),
    "utf8"
  );
  assert.match(consentSrc, /bottom-40 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-24/);

  const adminShellSrc = fs.readFileSync(
    path.join(process.cwd(), "src/components/admin/AdminAuthShell.tsx"),
    "utf8"
  );
  assert.doesNotMatch(adminShellSrc, /<main\b/);

  const homeHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(HomePage)
    )
  );
  assert.match(homeHtml, /text-slate-600">Click any card to route and expand full details/);
  assert.doesNotMatch(homeHtml, /\bfont-bold\b/);
  assert.doesNotMatch(homeHtml, /\buppercase tracking-wider\b/);
});

test("Site-wide dynamic toggles hide sections without deleting data, sanitize new configs, and unify announcement editing", () => {
  // Empty social URLs stay empty (no root domain fallbacks)
  const mergedEmptySocials = mergeSiteContent({
    meta: {
      ...DEFAULT_SITE_CONTENT.meta,
      socialLinkedIn: "",
      socialTwitter: "",
      socialGitHub: "",
    },
  });
  assert.equal(mergedEmptySocials.meta.socialLinkedIn, "");
  assert.equal(mergedEmptySocials.meta.socialTwitter, "");
  assert.equal(mergedEmptySocials.meta.socialGitHub, "");

  // Sanitizers clamp out-of-range values and preserve valid custom strings
  const marquee = sanitizeClientsSection({ enabled: false, speed: 500, speedOnHover: -5, gap: 4 });
  assert.equal(marquee.enabled, false);
  assert.equal(marquee.speed, 120);
  assert.equal(marquee.speedOnHover, 0);
  assert.equal(marquee.gap, 16);

  const footer = sanitizeFooter({
    enabled: false,
    showSocials: false,
    showLegalLinks: false,
    navHeading: "Studio",
    privacyLabel: "Data Policy",
  });
  assert.equal(footer.enabled, false);
  assert.equal(footer.showSocials, false);
  assert.equal(footer.showLegalLinks, false);
  assert.equal(footer.navHeading, "Studio");
  assert.equal(footer.privacyLabel, "Data Policy");

  const btt = sanitizeBackToTop({ enabled: false, threshold: 50, bgColor: "bad", iconColor: "#111827" });
  assert.equal(btt.enabled, false);
  assert.equal(btt.threshold, 100);
  assert.equal(btt.bgColor, DEFAULT_BACK_TO_TOP.bgColor);
  assert.equal(btt.iconColor, "#111827");

  const stack = sanitizeScrollStack({
    enabled: false,
    headline: "Capabilities",
    subtitle: "Focused builds",
    ctaText: "Explore",
    ctaHref: "javascript:alert(1)",
    cardCtaText: "Inspect",
  });
  assert.equal(stack.enabled, false);
  assert.equal(stack.headline, "Capabilities");
  assert.equal(stack.ctaHref, "/services");
  assert.equal(stack.cardCtaText, "Inspect");

  const depth = sanitizeDepthCarousel({
    enabled: false,
    headline: "Suite",
    ctaHref: "javascript:alert(1)",
  });
  assert.equal(depth.enabled, false);
  assert.equal(depth.headline, "Suite");
  assert.equal(depth.ctaHref, "/products");

  const drift = sanitizeDriftWall({ enabled: false, headline: "Stack" });
  assert.equal(drift.enabled, false);
  assert.equal(drift.headline, "Stack");

  const faq = sanitizeFaqIntro({
    enabled: false,
    items: [{ id: "fq-1", q: "How fast?", a: "Two weeks." }],
  });
  assert.equal(faq.enabled, false);
  assert.equal(faq.items?.[0]?.q, "How fast?");

  // Standalone component enabled: false renders empty string
  const baseCta = DEFAULT_SITE_CONTENT.ctaBanner!;
  const hiddenContent = mergeSiteContent({
    hero: { ...DEFAULT_SITE_CONTENT.hero, enabled: false },
    depthCarousel: { ...DEFAULT_DEPTH_CAROUSEL, enabled: false },
    scrollStack: { ...DEFAULT_SCROLL_STACK, enabled: false },
    driftWall: { ...DEFAULT_DRIFT_WALL, enabled: false },
    clientsSection: { ...DEFAULT_CLIENTS_SECTION, enabled: false },
    faqIntro: { ...DEFAULT_FAQ_INTRO, enabled: false },
    ctaBanner: { ...baseCta, enabled: false },
    footer: { ...DEFAULT_FOOTER, enabled: false },
    backToTop: { ...DEFAULT_BACK_TO_TOP, enabled: false },
  });

  assert.equal(
    renderToStaticMarkup(createElement(SiteContentProvider, { content: hiddenContent }, createElement(HeroSection))),
    ""
  );
  assert.equal(
    renderToStaticMarkup(createElement(SiteContentProvider, { content: hiddenContent }, createElement(ProductLinks, { variant: "showcase" }))),
    ""
  );
  assert.equal(renderToStaticMarkup(createElement(CTABanner, { enabled: false })), "");
  assert.equal(
    renderToStaticMarkup(createElement(SiteContentProvider, { content: hiddenContent }, createElement(Footer))),
    ""
  );
  assert.equal(
    renderToStaticMarkup(createElement(SiteContentProvider, { content: hiddenContent }, createElement(BackToTop))),
    ""
  );

  // HomeClient omits disabled marquee, services, tech-stack, faq, and CTA sections
  const hiddenHomeHtml = renderToStaticMarkup(
    createElement(SiteContentProvider, { content: hiddenContent }, createElement(HomePage))
  );
  assert.doesNotMatch(hiddenHomeHtml, /aria-label="Partner organizations"/);
  assert.doesNotMatch(hiddenHomeHtml, /id="services"/);
  assert.doesNotMatch(hiddenHomeHtml, /id="tech-stack"/);
  assert.doesNotMatch(hiddenHomeHtml, /id="faq"/);

  // Custom dynamic strings render on public views
  const customContent = mergeSiteContent({
    hero: { ...DEFAULT_SITE_CONTENT.hero, eyebrow: "Direct Senior Studio" },
    scrollStack: { ...DEFAULT_SCROLL_STACK, headline: "Custom Services Title", cardCtaText: "Details" },
    driftWall: { ...DEFAULT_DRIFT_WALL, headline: "Custom Tech Wall" },
    faqIntro: { ...DEFAULT_FAQ_INTRO, items: [{ id: "f1", q: "Custom FAQ Q?", a: "Custom FAQ A." }] },
    ctaBanner: { ...baseCta, highlights: ["Unique Guarantee Line"] },
    footer: { ...DEFAULT_FOOTER, navHeading: "Agency", showProductsColumn: false },
    meta: { ...DEFAULT_SITE_CONTENT.meta, socialLinkedIn: "", socialTwitter: "", socialGitHub: "" },
  });
  const customHomeHtml = renderToStaticMarkup(
    createElement(SiteContentProvider, { content: customContent }, createElement(HomePage))
  );
  assert.match(customHomeHtml, /Direct Senior Studio/);
  assert.match(customHomeHtml, /Custom Services Title/);
  assert.match(customHomeHtml, /Details/);
  assert.match(customHomeHtml, /Custom Tech Wall/);
  assert.match(customHomeHtml, /Custom FAQ Q\?/);
  assert.match(customHomeHtml, /Unique Guarantee Line/);

  const customFooterHtml = renderToStaticMarkup(
    createElement(SiteContentProvider, { content: customContent }, createElement(Footer))
  );
  assert.match(customFooterHtml, />Agency</);
  assert.doesNotMatch(customFooterHtml, />Products</);
  assert.doesNotMatch(customFooterHtml, /href="https:\/\/linkedin\.com"|href="https:\/\/twitter\.com"|href="https:\/\/github\.com"/);

  // Unified Announcement controls appear inside NavbarCustomizer
  const navCustomizerHtml = renderToStaticMarkup(
    createElement(NavbarCustomizer, {
      config: DEFAULT_NAVBAR,
      onChange: () => {},
      onReset: () => {},
      meta: DEFAULT_SITE_CONTENT.meta,
      onChangeMeta: () => {},
    })
  );
  assert.match(navCustomizerHtml, /Announcement Text/);
  assert.match(navCustomizerHtml, /Target Link URL/);
  assert.match(navCustomizerHtml, /Show Strip/);

  // FooterCustomizer renders visibility & Back-to-Top controls
  const footerCustomizerHtml = renderToStaticMarkup(
    createElement(FooterCustomizer, {
      footer: DEFAULT_FOOTER,
      backToTop: DEFAULT_BACK_TO_TOP,
      onChangeFooter: () => {},
      onResetFooter: () => {},
      onChangeBackToTop: () => {},
      onResetBackToTop: () => {},
    })
  );
  assert.match(footerCustomizerHtml, /Show Footer/);
  assert.match(footerCustomizerHtml, /Back-to-Top Floating Button/);
  assert.match(footerCustomizerHtml, /Scroll Trigger/);

  // Legacy aliases resolve to new hierarchical tabs
  assert.equal(resolveAdminTab("home_sections"), "home_marquee");
  assert.equal(resolveAdminTab("site_meta"), "global_navbar");
});

test("Admin mutations surface save/401 errors, roll back failed optimistic updates, and avoid native dialogs", () => {
  const storeSrc = fs.readFileSync(path.join(process.cwd(), "src/lib/site-store.ts"), "utf8");
  assert.match(storeSrc, /queuedSave/);
  assert.match(storeSrc, /activeSavePromise/);
  assert.match(storeSrc, /Session expired\. Sign in again/);
  assert.match(storeSrc, /const backedUp = await postSnapshotToServer\(snapshotLabel\)/);
  assert.match(storeSrc, /storeSnapshot = \{ \.\.\.storeSnapshot, content: prevContent \}/);
  assert.match(storeSrc, /storeSnapshot = \{ \.\.\.storeSnapshot, snapshots: prevSnapshots \}/);

  const adminSrc = fs.readFileSync(path.join(process.cwd(), "src/app/admin/page.tsx"), "utf8");
  assert.match(adminSrc, /role="alert"/);
  assert.match(adminSrc, /Sign in again/);
  assert.doesNotMatch(adminSrc, /\b(?:window\.)?(?:prompt|alert|confirm)\(/);

  const navCustSrc = fs.readFileSync(path.join(process.cwd(), "src/components/admin/NavbarCustomizer.tsx"), "utf8");
  const heroCustSrc = fs.readFileSync(path.join(process.cwd(), "src/components/admin/HeroBgCustomizer.tsx"), "utf8");
  const layoutSrc = fs.readFileSync(path.join(process.cwd(), "src/app/admin/layout.tsx"), "utf8");
  assert.doesNotMatch(navCustSrc, /Save &amp; Publish|Save & Publish/);
  assert.doesNotMatch(heroCustSrc, /Save &amp; Publish|Save & Publish/);
  assert.doesNotMatch(layoutSrc, /Loading Enterprise Console/);

  // Device Preview uses same-origin liveUrl and public pages allow 'self' framing while /admin and /api stay DENY
  assert.doesNotMatch(adminSrc, /src="http:\/\/localhost:3000"/);
  assert.match(adminSrc, /Restore Snapshot/);
  const nextCfgSrc = fs.readFileSync(path.join(process.cwd(), "next.config.ts"), "utf8");
  assert.match(nextCfgSrc, /buildCspDirectives\("'self'"\)/);
  assert.match(nextCfgSrc, /buildCspDirectives\("'none'"\)/);
  assert.match(nextCfgSrc, /value: "SAMEORIGIN"/);
  assert.match(nextCfgSrc, /value: "DENY"/);

  // Empty default socials/announcement, collision-safe snapshot IDs, and Footer email fit
  assert.equal(DEFAULT_SITE_CONTENT.meta.socialLinkedIn, "");
  assert.equal(DEFAULT_SITE_CONTENT.meta.socialTwitter, "");
  assert.equal(DEFAULT_SITE_CONTENT.meta.socialGitHub, "");
  assert.equal(DEFAULT_SITE_CONTENT.meta.announcementText, "");
  const snapRouteSrc = fs.readFileSync(path.join(process.cwd(), "src/app/api/admin/snapshots/route.ts"), "utf8");
  assert.match(snapRouteSrc, /randomUUID\(\)/);
  assert.doesNotMatch(snapRouteSrc, /snap-\$\{Date\.now\(\)\}/);
  assert.match(storeSrc, /snap-pending-/);
  assert.match(adminSrc, /snap\.id\.startsWith\("snap-pending-"\)/);
  const footerSrc = fs.readFileSync(path.join(process.cwd(), "src/components/layout/Footer.tsx"), "utf8");
  assert.match(footerSrc, /lg:flex lg:items-start lg:justify-between/);
  assert.match(footerSrc, /lg:whitespace-nowrap/);
  const noOfficeFooterHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: mergeSiteContent({ footer: { ...DEFAULT_FOOTER, showOfficeColumn: false } }) },
      createElement(Footer)
    )
  );
  assert.doesNotMatch(noOfficeFooterHtml, />Office</);
  assert.match(noOfficeFooterHtml, /class="col-span-2 sm:col-span-1 lg:shrink-0"><h3[^>]*>Products</);

  // Services Shipped Systems showcase sanitization, non-overlapping carousel, and admin customizer
  const clampedShowcase = sanitizeServicesShowcase({
    enabled: false,
    eyebrow: "Custom Eyebrow",
    headline: "Custom Shipped",
    aspect: 9,
    curvature: -2,
    autoPlay: true,
    showControls: false,
    showDots: false,
    draggable: false,
  });
  assert.equal(clampedShowcase.enabled, false);
  assert.equal(clampedShowcase.eyebrow, "Custom Eyebrow");
  assert.equal(clampedShowcase.headline, "Custom Shipped");
  assert.equal(clampedShowcase.aspect, 2);
  assert.equal(clampedShowcase.curvature, 0);
  assert.equal(clampedShowcase.autoPlay, true);
  assert.equal(clampedShowcase.showControls, false);
  assert.equal(clampedShowcase.showDots, false);
  assert.equal(clampedShowcase.draggable, false);
  assert.equal(DEFAULT_SERVICES_SHOWCASE.autoPlay, false);

  const footerCfg = sanitizeFooter({
    ctaEyebrow: "Talk to engineers",
    ctaHeadline: "Ship reliably.",
    ctaLinkLabel: "Start now",
    ctaHref: "javascript:alert(1)",
    wordmark: "FactualTech",
  });
  assert.equal(footerCfg.ctaEyebrow, "Talk to engineers");
  assert.equal(footerCfg.ctaHeadline, "Ship reliably.");
  assert.equal(footerCfg.ctaLinkLabel, "Start now");
  assert.equal(footerCfg.ctaHref, "/contact");
  assert.equal(footerCfg.wordmark, "FactualTech");

  assert.equal(sanitizeProducts(undefined), undefined);
  assert.deepEqual(sanitizeProducts([]), []);
  const cleanedProducts = sanitizeProducts([
    { name: "Alpha", slug: "alpha", website: "javascript:alert(1)", image: "javascript:alert(2)", enabled: false },
    { name: "Alpha Duplicate", slug: "alpha", website: "https://alpha.example" },
  ]);
  assert.equal(cleanedProducts?.length, 2);
  assert.equal(cleanedProducts?.[0].slug, "alpha");
  assert.equal(cleanedProducts?.[0].website, undefined);
  assert.equal(cleanedProducts?.[0].image, "/projects/sancharone-dashboard.png");
  assert.equal(cleanedProducts?.[0].enabled, false);
  assert.equal(cleanedProducts?.[1].slug, "alpha-2");
  assert.equal(cleanedProducts?.[1].website, "https://alpha.example/");

  assert.equal(sanitizeServicePillars(undefined), undefined);
  assert.deepEqual(sanitizeServicePillars([]), []);
  const cleanedPillars = sanitizeServicePillars([
    { title: "Web Apps", slug: "web-apps", enabled: false },
    { title: "Web Apps Two", slug: "web-apps" },
  ]);
  assert.equal(cleanedPillars?.[0].slug, "web-apps");
  assert.equal(cleanedPillars?.[0].enabled, false);
  assert.equal(cleanedPillars?.[1].slug, "web-apps-2");

  assert.match(adminSrc, /ServicePillarsEditor/);
  assert.match(adminSrc, /ProductsEditor/);

  // Prove custom footer wordmark, product FAQ in collapsed FaqBand, and live DepthCarousel products prop
  const customFooterHtml = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: mergeSiteContent({ footer: { ...DEFAULT_FOOTER, wordmark: "QATest" } }) },
      createElement(Footer)
    )
  );
  assert.match(customFooterHtml, />QATest</);

  const customProduct = {
    ...PRODUCTS[0],
    slug: "qa-test-product",
    name: "QA-Test Product",
    faqs: [{ q: "Is QA-Test Product temporary?", a: "Yes, temporary check." }],
  };
  const productDetailHtml = renderToStaticMarkup(
    createElement(ProductDetailView, { product: customProduct, caseStudySlot: null })
  );
  assert.match(productDetailHtml, /Is QA-Test Product temporary\?/);
  assert.match(productDetailHtml, /Yes, temporary check\./);

  const customPreviewHtml = renderToStaticMarkup(
    createElement(DepthCarouselCustomizer, {
      config: DEFAULT_DEPTH_CAROUSEL,
      products: [
        { ...customProduct, enabled: true },
        { ...PRODUCTS[1], enabled: false },
      ],
      onChange: () => {},
      onReset: () => {},
    })
  );
  assert.match(customPreviewHtml, /QA-Test Product/);
  assert.doesNotMatch(customPreviewHtml, /JewelFlows/);
});
