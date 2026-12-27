import type { ConsentDecision } from "@/lib/legal";

const VALID_POLICY_VERSION_RE = /^[a-zA-Z0-9._-]{1,32}$/;
const PUBLIC_DECISIONS = new Set<ConsentDecision>([
  "accept_all",
  "essential_only",
  "custom",
  "withdrawn",
]);
const VALID_SOURCES = new Set([
  "banner",
  "preferences",
  "privacy_page",
  "footer",
  "contact_form",
]);

export interface ValidatedConsentPayload {
  policyVersion: string;
  decision: Exclude<ConsentDecision, "form_inquiry">;
  essentialConsent: boolean;
  analyticsConsent: boolean;
  policyAccepted: boolean;
  source: string;
}

/** Validates and normalizes public visitor consent payloads for DPDP audit logging. */
export function parsePublicConsentPayload(
  raw: unknown
): { ok: true; data: ValidatedConsentPayload } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid JSON payload." };
  }

  const body = raw as Record<string, unknown>;
  const policyVersion = typeof body.policyVersion === "string" ? body.policyVersion.trim() : "";
  if (!VALID_POLICY_VERSION_RE.test(policyVersion)) {
    return { ok: false, error: "Invalid policyVersion." };
  }

  const rawDecision = typeof body.decision === "string" ? body.decision.trim() : "";
  if (!PUBLIC_DECISIONS.has(rawDecision as ConsentDecision) || rawDecision === "form_inquiry") {
    return { ok: false, error: "Invalid consent decision." };
  }
  const decision = rawDecision as Exclude<ConsentDecision, "form_inquiry">;

  const rawSource = typeof body.source === "string" ? body.source.trim() : "banner";
  const source = VALID_SOURCES.has(rawSource) ? rawSource : "banner";

  const analyticsConsent =
    decision === "accept_all"
      ? true
      : decision === "essential_only" || decision === "withdrawn"
      ? false
      : Boolean(body.analyticsConsent);

  const policyAccepted = decision !== "withdrawn" && body.policyAccepted !== false;

  return {
    ok: true,
    data: {
      policyVersion,
      decision,
      essentialConsent: true,
      analyticsConsent,
      policyAccepted,
      source,
    },
  };
}
