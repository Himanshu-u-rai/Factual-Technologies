"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_CHANGED_EVENT, hasAnalyticsConsent } from "@/lib/legal";
import { useSiteContent } from "@/lib/site-store";

/**
 * First-party privacy-safe route & referrer beacon (zero cookies, zero IPs, zero third-party requests).
 * Respects India DPDP opt-in consent whenever the site consent notice banner is active.
 */
export default function TelemetryBeacon() {
  const pathname = usePathname();
  const { content } = useSiteContent();
  const legal = content.legal;
  const lastTrackedRef = useRef<string | null>(null);
  const [consentTick, setConsentTick] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onConsentChange = () => setConsentTick((prev) => prev + 1);
    window.addEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onConsentChange);
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (!hasAnalyticsConsent(legal.policyVersion, legal.bannerEnabled !== false)) return;
    const trackKey = `${pathname}:${legal.policyVersion}`;
    if (lastTrackedRef.current === trackKey) return;
    lastTrackedRef.current = trackKey;

    const searchParams =
      typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const utmSource = searchParams?.get("utm_source") || "";
    const referrer = typeof document !== "undefined" ? document.referrer || "" : "";

    void fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer,
        utmSource,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, legal.policyVersion, legal.bannerEnabled, consentTick]);

  return null;
}
