'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PiKeyDuotone as KeyRound,
  PiShieldCheckDuotone,
} from "react-icons/pi";
import AdminAuthShell from "@/components/admin/AdminAuthShell";
import Button from "@/components/ui/Button";
import { ShowcaseImage } from "@/components/ui/EditorialMedia";
import { FormAlert, Input } from "@/components/ui/FormControls";

export default function AdminSetupPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [requiresSetupToken, setRequiresSetupToken] = useState(false);
  const [smtpConfigured, setSmtpConfigured] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupToken, setSetupToken] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    email: string;
    deliveredVia: string;
    devVerificationUrl?: string;
  } | null>(null);

  useEffect(() => {
    document.title ="One-Time Admin Setup | Factual Technologies";
    let active = true;

    const loadState = async () => {
      try {
        const res = await fetch("/api/auth/setup", { cache: "no-store" });
        if (!active) return;
        if (!res.ok) {
          setError("Unable to reach the PostgreSQL setup service.");
          setChecking(false);
          return;
        }
        const data = (await res.json()) as {
          initialized?: boolean;
          setupLocked?: boolean;
          requiresSetupToken?: boolean;
          smtpConfigured?: boolean;
        };
        if (data.setupLocked || data.initialized) {
          router.replace("/admin/login");
          return;
        }
        setRequiresSetupToken(Boolean(data.requiresSetupToken));
        setSmtpConfigured(Boolean(data.smtpConfigured));
      } catch {
        if (active) setError("Network error while checking setup state.");
      } finally {
        if (active) setChecking(false);
      }
    };

    void loadState();
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!email.trim()) {
      setError("Work email is required.");
      return;
    }
    if (password.length < 10) {
      setError("Password must be at least 10 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (requiresSetupToken && !setupToken.trim()) {
      setError("Bootstrap setup token is required on this server.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: {"Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          setupToken: setupToken.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        email?: string;
        deliveredVia?: string;
        devVerificationUrl?: string;
        error?: string;
      };

      if (res.status === 403 && data.error?.includes("already complete")) {
        router.replace("/admin/login");
        return;
      }

      if (!res.ok) {
        setError(data.error || "Unable to complete administrator setup.");
        return;
      }

      setSubmittedResult({
        email: data.email || email.trim(),
        deliveredVia: data.deliveredVia || "smtp",
        devVerificationUrl: data.devVerificationUrl,
      });
    } catch {
      setError("Network error submitting administrator setup.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!submittedResult) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "PUT",
        headers: {"Content-Type": "application/json" },
        body: JSON.stringify({ email: submittedResult.email }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        deliveredVia?: string;
        devVerificationUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to resend verification email.");
        return;
      }
      setSubmittedResult({
        email: submittedResult.email,
        deliveredVia: data.deliveredVia || submittedResult.deliveredVia,
        devVerificationUrl: data.devVerificationUrl || submittedResult.devVerificationUrl,
      });
    } catch {
      setError("Network error resending verification link.");
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <AdminAuthShell
      securityLabel="BOOTSTRAP_SETUP // ONE_TIME_PROVISIONING"
      aside={
        <div className="space-y-6">
          <ShowcaseImage
            src="/images/engineering-pair.jpg"
            alt="Engineers setting up production infrastructure"
            ratio="4/3"
          />
          <div className="space-y-2 max-w-md">
            <p className="text-base font-semibold text-slate-950">
              One-time administrator bootstrap
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              This registration screen unlocks only when PostgreSQL has zero verified admins. After email verification, setup closes permanently.
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {!submittedResult ? (
          <>
            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950">
                Create initial admin
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Register the first verified administrator account for Factual Technologies.
              </p>
            </div>

            {!smtpConfigured && (
              <FormAlert variant="info">
                Local preview email mode active (<code className="font-mono">SMTP_HOST</code> unset). A clickable verification link will appear here after registration.
              </FormAlert>
            )}

            {error && <FormAlert variant="error">{error}</FormAlert>}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {requiresSetupToken && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="setupToken"
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-800"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    <span>Bootstrap Setup Token</span>
                  </label>
                  <Input
                    id="setupToken"
                    type="password"
                    required
                    value={setupToken}
                    onChange={(e) => setSetupToken(e.target.value)}
                    placeholder="Paste SETUP_TOKEN from server .env"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="name" className="block text-sm font-medium text-slate-800">
                  Full Name
                </label>
                <Input
                  id="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-slate-800">
                  Work Email
                </label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-slate-800">
                  Password <span className="text-xs font-normal text-slate-500">(10+ chars, upper/lower/number/symbol)</span>
                </label>
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Choose a strong password"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-800">
                  Confirm Password
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={submitting}
                className="w-full mt-2"
              >
                {submitting ? "Creating account..." : "Create administrator & send link"}
              </Button>
            </form>
          </>
        ) : (
          <div className="space-y-5">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <PiShieldCheckDuotone className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
                Verify your email
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                We prepared a 30-minute verification link for{""}
                <span className="font-semibold text-slate-950">{submittedResult.email}</span>.
                Opening the link verifies your account and locks this setup route.
              </p>
            </div>

            {submittedResult.devVerificationUrl && (
              <FormAlert variant="success" title="Local Development Verification Link">
                <a
                  href={submittedResult.devVerificationUrl}
                  className="block text-xs font-mono text-blue-700 underline break-all"
                >
                  {submittedResult.devVerificationUrl}
                </a>
              </FormAlert>
            )}

            {error && <FormAlert variant="error">{error}</FormAlert>}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleResend}
                disabled={submitting}
              >
                {submitting ? "Resending..." : "Resend email"}
              </Button>
              <Link
                href="/admin/login"
                className="min-h-[44px] inline-flex items-center px-4 text-sm font-medium text-slate-600 hover:text-slate-950 underline underline-offset-4"
              >
                Go to sign in
              </Link>
            </div>
          </div>
        )}
      </div>
    </AdminAuthShell>
  );
}
