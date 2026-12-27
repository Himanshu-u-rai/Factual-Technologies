import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  bumpPolicyVersion,
  CONSENT_STORAGE_KEY,
  DEFAULT_LEGAL_CONTENT,
  hasAnalyticsConsent,
} from "../src/lib/legal";
import { parsePublicConsentPayload } from "../src/lib/consent-validation";
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from "../src/lib/site-defaults";
import { SiteContentProvider } from "../src/components/providers/SiteContentProvider";
import ContactClient from "../src/app/contact/ContactClient";
import * as authModule from "../src/lib/server/auth";
import * as contentModule from "../src/lib/server/content";
import * as dbModule from "../src/lib/server/db";
import * as rateLimitModule from "../src/lib/server/rate-limit";
import * as consentRoute from "../src/app/api/consent/route";
import * as adminConsentLogsRoute from "../src/app/api/admin/consent-logs/route";
import * as inquiriesRoute from "../src/app/api/inquiries/route";

const mockAdmin: authModule.AuthenticatedAdmin = {
  id: "admin-1",
  email: "admin@factualtechnologies.tech",
  name: "Test Admin",
  role: "Super Admin",
  emailVerified: true,
  twoFactorEnabled: true,
  sessionCreatedAt: Date.now(),
  lastActiveAt: Date.now(),
  ttlMinutes: 30,
  tokenHash: "hash-1",
};

test("parsePublicConsentPayload validates DPDP decisions and rejects invalid or spoofed inputs", () => {
  const acceptAll = parsePublicConsentPayload({
    policyVersion: "2026.1",
    decision: "accept_all",
    source: "banner",
  });
  assert.equal(acceptAll.ok, true);
  if (acceptAll.ok) {
    assert.equal(acceptAll.data.analyticsConsent, true);
    assert.equal(acceptAll.data.policyAccepted, true);
  }

  const essentialOnly = parsePublicConsentPayload({
    policyVersion: "2026.1",
    decision: "essential_only",
    analyticsConsent: true, // ignored cleanly when essential_only chosen
  });
  assert.equal(essentialOnly.ok, true);
  if (essentialOnly.ok) {
    assert.equal(essentialOnly.data.analyticsConsent, false);
    assert.equal(essentialOnly.data.policyAccepted, true);
  }

  const withdrawn = parsePublicConsentPayload({
    policyVersion: "2026.1",
    decision: "withdrawn",
    analyticsConsent: true,
    policyAccepted: true,
  });
  assert.equal(withdrawn.ok, true);
  if (withdrawn.ok) {
    assert.equal(withdrawn.data.analyticsConsent, false);
    assert.equal(withdrawn.data.policyAccepted, false);
  }

  assert.equal(
    parsePublicConsentPayload({ policyVersion: "2026.1", decision: "form_inquiry" }).ok,
    false
  );
  assert.equal(
    parsePublicConsentPayload({ policyVersion: "invalid version!", decision: "accept_all" }).ok,
    false
  );
});

test("bumpPolicyVersion increments versions and hasAnalyticsConsent requires explicit matching opt-in", () => {
  assert.equal(bumpPolicyVersion("2026.1"), "2026.2");
  assert.equal(bumpPolicyVersion("2026.9"), "2026.10");

  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (k: string) => storage.get(k) ?? null,
        setItem: (k: string, v: string) => storage.set(k, v),
      },
      dispatchEvent: () => true,
    },
  });

  try {
    assert.equal(hasAnalyticsConsent("2026.1", true), false);
    assert.equal(hasAnalyticsConsent("2026.1", false), true);

    storage.set(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: "2026.1",
        decision: "accept_all",
        essential: true,
        analytics: true,
        policyAccepted: true,
        updatedAt: "2026-12-16T00:00:00Z",
      })
    );
    assert.equal(hasAnalyticsConsent("2026.1", true), true);
    assert.equal(hasAnalyticsConsent("2026.2", true), false);

    storage.set(
      CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: "2026.2",
        decision: "withdrawn",
        essential: true,
        analytics: true,
        policyAccepted: false,
        updatedAt: "2026-12-16T00:00:00Z",
      })
    );
    assert.equal(hasAnalyticsConsent("2026.2", true), false);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("mergeSiteContent provides DPDP defaults and preserves empty admin dataPurposes", () => {
  const withDefaults = mergeSiteContent({});
  assert.equal(withDefaults.legal.policyVersion, DEFAULT_LEGAL_CONTENT.policyVersion);
  assert.equal(withDefaults.legal.dataPurposes.length, DEFAULT_LEGAL_CONTENT.dataPurposes.length);

  const emptied = mergeSiteContent({
    legal: { ...DEFAULT_LEGAL_CONTENT, dataPurposes: [] },
  });
  assert.deepEqual(emptied.legal.dataPurposes, []);
});

test("POST /api/consent persists valid consent and DELETE /api/admin/consent-logs returns 405", async (t) => {
  t.mock.method(rateLimitModule, "enforceFixedWindowRateLimit", async () => ({
    allowed: true,
    attempts: 1,
    remainingSeconds: 600,
  }));
  const queries: string[] = [];
  t.mock.method(dbModule, "dbQuery", (async (sql: string) => {
    queries.push(sql);
    return { rows: [], rowCount: 1 };
  }) as unknown as typeof dbModule.dbQuery);

  const req = new Request("https://factualtechnologies.tech/api/consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      policyVersion: "2026.1",
      decision: "accept_all",
      source: "banner",
    }),
  });
  const res = await consentRoute.POST(req);
  assert.equal(res.status, 201);
  assert.equal(queries.length, 1);
  assert.match(queries[0], /INSERT INTO consent_logs/);

  const badReq = new Request("https://factualtechnologies.tech/api/consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ policyVersion: "2026.1", decision: "unknown" }),
  });
  const badRes = await consentRoute.POST(badReq);
  assert.equal(badRes.status, 400);

  t.mock.method(authModule, "requireAdmin", async () => ({ admin: mockAdmin }));
  const delRes = await adminConsentLogsRoute.DELETE();
  assert.equal(delRes.status, 405);
  assert.equal(delRes.headers.get("allow"), "GET");
});

test("POST /api/inquiries enforces DPDP consentAccepted when requireFormConsent is true", async (t) => {
  t.mock.method(rateLimitModule, "enforceFixedWindowRateLimit", async () => ({
    allowed: true,
    attempts: 1,
    remainingSeconds: 600,
  }));
  t.mock.method(contentModule, "loadMergedSiteContent", async () => DEFAULT_SITE_CONTENT);
  t.mock.method(authModule, "getServerSettings", async () => ({
    slaThreshold: 99.99,
    webhookUrl: "",
    apiKey: "",
    alertEmail: "",
    autoAssignEnabled: false,
    twoFactorRequired: false,
    sessionTimeoutMinutes: 30,
    complianceBadges: [],
  }));
  const insertedSql: string[] = [];
  t.mock.method(dbModule, "dbQuery", (async (sql: string) => {
    insertedSql.push(sql);
    return { rows: [], rowCount: 1 };
  }) as unknown as typeof dbModule.dbQuery);
  t.mock.method(dbModule, "recordAuditLog", async () => {});

  const rejectedReq = new Request("https://factualtechnologies.tech/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Aarav Mehta",
      email: "aarav@example.com",
      message: "Need help migrating our ledger APIs.",
    }),
  });
  const rejectedRes = await inquiriesRoute.POST(rejectedReq);
  assert.equal(rejectedRes.status, 400);

  const okReq = new Request("https://factualtechnologies.tech/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Aarav Mehta",
      email: "aarav@example.com",
      message: "Need help migrating our ledger APIs.",
      consentAccepted: true,
      consentVersion: "2026.1",
    }),
  });
  const okRes = await inquiriesRoute.POST(okReq);
  assert.equal(okRes.status, 201);
  assert.ok(insertedSql.some((s) => s.includes("INSERT INTO inquiries")));
  assert.ok(insertedSql.some((s) => s.includes("INSERT INTO consent_logs")));
});

test("ContactClient renders an unchecked DPDP consent checkbox and links to /privacy and /terms", () => {
  const html = renderToStaticMarkup(
    createElement(
      SiteContentProvider,
      { content: DEFAULT_SITE_CONTENT },
      createElement(ContactClient, {})
    )
  );
  assert.match(html, /Data Notice \(DPDP Act\)/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/terms"/);
  assert.doesNotMatch(html, /id="dpdp-consent"[^>]*checked=/);
});
