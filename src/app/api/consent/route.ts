import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { parsePublicConsentPayload } from "@/lib/consent-validation";
import { getClientIp } from "@/lib/server/crypto";
import { dbQuery } from "@/lib/server/db";
import { enforceFixedWindowRateLimit } from "@/lib/server/rate-limit";

/**
 * Privacy-first public DPDP consent audit recorder.
 * Stores versioned consent decisions and timestamps with zero visitor PII or IPs.
 */
export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json({ error: "Unsupported Content-Type." }, { status: 415 });
    }

    const ip = getClientIp(req);
    const limit = await enforceFixedWindowRateLimit(`consent:ip:${ip}`, 30, 600);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many consent updates. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(limit.remainingSeconds) } }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = parsePublicConsentPayload(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const id = `CNS-${crypto.randomUUID()}`;
    const { policyVersion, decision, essentialConsent, analyticsConsent, policyAccepted, source } =
      parsed.data;

    await dbQuery(
      `INSERT INTO consent_logs
         (id, policy_version, decision, essential_consent, analytics_consent, policy_accepted, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, policyVersion, decision, essentialConsent, analyticsConsent, policyAccepted, source]
    );

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    console.error("Failed to record DPDP consent event:", err);
    return NextResponse.json({ error: "Unable to record consent preference." }, { status: 500 });
  }
}
