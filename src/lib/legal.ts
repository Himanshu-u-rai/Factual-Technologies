export interface DataPurposeItem {
  id: string;
  category: string;
  dataCollected: string;
  purpose: string;
  retention: string;
  legalBasis: string;
}

export interface LegalComplianceContent {
  bannerEnabled: boolean;
  requireFormConsent: boolean;
  policyVersion: string;
  lastUpdated: string;
  entityName: string;
  jurisdiction: string;
  grievanceOfficerName: string;
  grievanceOfficerRole: string;
  grievanceEmail: string;
  grievanceAddress: string;
  grievanceSla: string;
  bannerTitle: string;
  bannerDescription: string;
  acceptAllLabel: string;
  essentialOnlyLabel: string;
  formConsentLabel: string;
  dataPurposes: DataPurposeItem[];
  privacyPolicyMarkdown: string;
  termsMarkdown: string;
}

export type ConsentDecision =
  | "accept_all"
  | "essential_only"
  | "custom"
  | "withdrawn"
  | "form_inquiry";

export interface StoredConsentRecord {
  version: string;
  decision: Exclude<ConsentDecision, "form_inquiry">;
  essential: boolean;
  analytics: boolean;
  policyAccepted: boolean;
  updatedAt: string;
}

export const CONSENT_STORAGE_KEY = "ft_dpdp_consent_v1";
export const CONSENT_CHANGED_EVENT = "factual:consent_changed";
export const OPEN_CONSENT_PREFS_EVENT = "factual:open_consent_preferences";

export const DEFAULT_LEGAL_CONTENT: LegalComplianceContent = {
  bannerEnabled: true,
  requireFormConsent: true,
  policyVersion: "2026.1",
  lastUpdated: "2026-12-16",
  entityName: "Factual Technologies",
  jurisdiction: "Kutch, Gujarat, India",
  grievanceOfficerName: "Grievance Officer, Factual Technologies",
  grievanceOfficerRole: "Grievance & Data Protection Officer",
  grievanceEmail: "contact@factualtechnologies.tech",
  grievanceAddress: "Kutch, Gujarat, India",
  grievanceSla: "Acknowledged within 48 hours; resolved within 30 days under India DPDP Rules.",
  bannerTitle: "Privacy Notice & Terms Acceptance",
  bannerDescription:
    "In accordance with India's Digital Personal Data Protection (DPDP) Act & Rules, choose whether to enable optional first-party route analytics alongside essential site security.",
  acceptAllLabel: "Accept All",
  essentialOnlyLabel: "Essential Only",
  formConsentLabel:
    "I have read the Privacy Notice and accept the Terms of Service, and consent to processing my inquiry details to respond to my request.",
  dataPurposes: [
    {
      id: "dp-essential",
      category: "Essential Security & Consent State",
      dataCollected: "Local consent decision state; signed HttpOnly session token (admin console only).",
      purpose: "Record your consent choice, prevent cross-site request forgery, and keep admin sessions secure.",
      retention: "Session or up to 180 days",
      legalBasis: "Necessary for requested site operation",
    },
    {
      id: "dp-inquiry",
      category: "Project & Product Inquiries",
      dataCollected: "Full name, work email address, organization name, and technical inquiry message.",
      purpose: "Evaluate project requirements, schedule walkthroughs, and reply to your request.",
      retention: "Up to 24 months or until erasure request",
      legalBasis: "Explicit informed consent on form submission",
    },
    {
      id: "dp-analytics",
      category: "First-Party Route Analytics (Optional)",
      dataCollected: "Visited URL path and public referrer/UTM source only (no cookies, no IP addresses, no cross-site tracking).",
      purpose: "Understand aggregate readership across engineering guides, services, and product pages.",
      retention: "Aggregated daily counts",
      legalBasis: "Optional opt-in consent via notice banner",
    },
  ],
  privacyPolicyMarkdown: `## 1. Overview & Data Fiduciary
Factual Technologies ("we", "our", "Data Fiduciary") operates from **Kutch, Gujarat, India**. This Privacy Notice explains what personal data we collect on **factualtechnologies.tech**, why we process it, how long we retain it, and how you can exercise or withdraw your consent under India's **Digital Personal Data Protection Act, 2023 (DPDP Act)** and **DPDP Rules**.

## 2. Specific Purposes & Data Minimization
We do not bundle unrelated permissions or run third-party advertising trackers. Every processing activity is listed above in our itemized schedule and falls into three clear categories:
- **Essential Site Security:** Local browser storage of your consent preference, same-origin request validation, and \`HttpOnly\` session cookies strictly for authenticated administrators.
- **Contact & Product Walkthrough Inquiries:** Your name, work email, organization, and project scope notes submitted voluntarily via \`/contact\` are used exclusively to respond to your inquiry and scope engineering work.
- **Optional First-Party Route Telemetry:** Only when you opt in to optional analytics, we record aggregate route views and public referrer domains without storing cookies or IP addresses.

## 3. Your Rights as a Data Principal (India DPDP Act)
You hold full control over your personal data and may exercise any of the following rights at any time:
- **Right to Withdraw Consent:** Use **Consent Settings** in the footer (or above on this page) to withdraw optional analytics consent with one click, with the same ease as giving consent.
- **Right to Access, Correction & Erasure:** Request a summary of personal data associated with your inquiry, ask for inaccurate records to be corrected, or request permanent deletion when retention is no longer required.
- **Right to Nominate & Grievance Redressal:** Contact our Grievance Officer below for resolution, or escalate unresolved concerns to the **Data Protection Board of India (DPBI)**.

## 4. Security Safeguards & Breach Notification
We enforce HTTPS transport security, Content Security Policy headers, \`HMAC-SHA256\` signed administrative sessions, rate-limited endpoints, and parameterized PostgreSQL queries. Should a personal data breach occur, affected principals and the DPBI will be notified as required by law.

## 5. Children's Data
Our services and software walkthroughs are built for business and engineering teams; we do not knowingly collect personal data from individuals under 18 years of age.`,
  termsMarkdown: `## 1. Acceptance of Terms
By accessing **factualtechnologies.tech**, submitting a project inquiry, or acknowledging our notice banner, you agree to these **Terms of Service** and our **Privacy Notice**.

## 2. Website Scope & No Client Relationship Prior to Written Agreement
Public pages, product documentation, architecture guides, and demo walkthroughs are provided for informational purposes. Viewing this website or submitting an inquiry does not create a binding delivery SLA or engineering services contract until both parties execute a written Statement of Work (SOW) or Master Services Agreement.

## 3. Acceptable Use
You agree not to:
- Probe, scan, or bypass security controls, rate limits, authentication boundaries, or admin routes;
- Submit unlawful, defamatory, automated spam, or malicious payloads via inquiry forms or API endpoints;
- Scrape or republish proprietary site content or product screenshots as your own service offering.

## 4. Intellectual Property
All source code, UI systems, trademarks, product names (**SancharOne**, **JewelFlows**, **RestroOne**), documentation, and visual assets published on this domain belong to **Factual Technologies** unless otherwise noted. Client project IP terms are governed exclusively by signed project contracts.

## 5. Third-Party Product Links & Disclaimers
External links to our SaaS websites or partner tools are governed by their respective terms and notices. While we strive for factual accuracy and reliability, this informational website is provided on an "as available" basis without warranties beyond those explicitly agreed in signed contracts.

## 6. Governing Law & Jurisdiction
These Terms are governed by the laws of **India**, and any disputes arising out of website usage shall be subject to the exclusive jurisdiction of competent courts in **Kutch, Gujarat, India**.`,
};

/** Increments semantic/YYYY.N style policy versions cleanly (e.g. "2026.1" -> "2026.2"). */
export function bumpPolicyVersion(currentVersion: string): string {
  const trimmed = (currentVersion || "").trim();
  const match = /^(\d{4})\.(\d+)$/.exec(trimmed);
  if (match) {
    return `${match[1]}.${Number(match[2]) + 1}`;
  }
  const num = Number(trimmed);
  if (Number.isFinite(num) && /^\d+$/.test(trimmed)) {
    return String(num + 1);
  }
  return `${new Date().getFullYear()}.1`;
}

/** Reads stored visitor consent record safely from localStorage. */
export function readStoredConsent(): StoredConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredConsentRecord> | null;
    if (
      !parsed ||
      typeof parsed.version !== "string" ||
      typeof parsed.essential !== "boolean" ||
      typeof parsed.analytics !== "boolean" ||
      typeof parsed.policyAccepted !== "boolean"
    ) {
      return null;
    }
    const decision =
      parsed.decision === "accept_all" ||
      parsed.decision === "essential_only" ||
      parsed.decision === "custom" ||
      parsed.decision === "withdrawn"
        ? parsed.decision
        : parsed.analytics
        ? "accept_all"
        : "essential_only";
    return {
      version: parsed.version,
      decision,
      essential: parsed.essential,
      analytics: parsed.analytics,
      policyAccepted: parsed.policyAccepted,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/** Persists visitor consent choice in localStorage and broadcasts change events. */
export function writeStoredConsent(record: StoredConsentRecord): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT, { detail: record }));
  } catch {
    // Storage may be restricted in hardened browser modes; fail gracefully without crashing UI
  }
}

/** Returns true if optional first-party route analytics may run under active DPDP rules. */
export function hasAnalyticsConsent(policyVersion: string, bannerEnabled: boolean): boolean {
  if (!bannerEnabled) return true;
  const stored = readStoredConsent();
  if (!stored) return false;
  return stored.version === policyVersion && stored.analytics === true && stored.decision !== "withdrawn";
}

/** Opens the consent preference controls on demand for effortless DPDP withdrawal/updates. */
export function openConsentPreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_PREFS_EVENT));
}
