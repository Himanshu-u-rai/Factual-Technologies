import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/auth";
import { dbQuery } from "@/lib/server/db";

interface ConsentLogRow {
  id: string;
  policy_version: string;
  decision: string;
  essential_consent: boolean;
  analytics_consent: boolean;
  policy_accepted: boolean;
  source: string;
  created_at: Date;
}

/** Protected admin endpoint returning DPDP consent aggregates and immutable consent proof rows. */
export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  try {
    const [summaryRes, logsRes] = await Promise.all([
      dbQuery<{
        total: number;
        accept_all: number;
        essential_only: number;
        custom: number;
        withdrawn: number;
        form_inquiry: number;
      }>(`
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE decision = 'accept_all')::int AS accept_all,
          COUNT(*) FILTER (WHERE decision = 'essential_only')::int AS essential_only,
          COUNT(*) FILTER (WHERE decision = 'custom')::int AS custom,
          COUNT(*) FILTER (WHERE decision = 'withdrawn')::int AS withdrawn,
          COUNT(*) FILTER (WHERE decision = 'form_inquiry')::int AS form_inquiry
        FROM consent_logs
      `),
      dbQuery<ConsentLogRow>(
        `SELECT id, policy_version, decision, essential_consent, analytics_consent, policy_accepted, source, created_at
         FROM consent_logs
         ORDER BY created_at DESC
         LIMIT 50`
      ),
    ]);

    const summary = summaryRes.rows[0] || {
      total: 0,
      accept_all: 0,
      essential_only: 0,
      custom: 0,
      withdrawn: 0,
      form_inquiry: 0,
    };

    return NextResponse.json(
      {
        stats: {
          total: summary.total,
          acceptAll: summary.accept_all,
          essentialOnly: summary.essential_only,
          custom: summary.custom,
          withdrawn: summary.withdrawn,
          formInquiry: summary.form_inquiry,
        },
        logs: logsRes.rows.map((row) => ({
          id: row.id,
          policyVersion: row.policy_version,
          decision: row.decision,
          essentialConsent: Boolean(row.essential_consent),
          analyticsConsent: Boolean(row.analytics_consent),
          policyAccepted: Boolean(row.policy_accepted),
          source: row.source,
          createdAt: new Date(row.created_at).toISOString(),
        })),
      },
      { headers: { "Cache-Control": "no-store, private" } }
    );
  } catch (err) {
    console.error("Failed to load DPDP consent logs:", err);
    return NextResponse.json({ error: "Failed to load consent logs." }, { status: 500 });
  }
}

/** Consent proof records are immutable under DPDP audit requirements. */
export async function DELETE() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  return NextResponse.json(
    { error: "Consent proof logs are immutable and cannot be deleted." },
    { status: 405, headers: { Allow: "GET" } }
  );
}
