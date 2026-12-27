'use client';

import React, { useEffect, useState } from "react";
import Link from "next/link";
import AdminAuthShell from "@/components/admin/AdminAuthShell";
import Button from "@/components/ui/Button";
import { FormAlert, Input } from "@/components/ui/FormControls";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message: string;
    devResetUrl?: string;
  } | null>(null);

  useEffect(() => {
    document.title = "Forgot Password | Factual Technologies";
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Please enter your administrator email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        devResetUrl?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to request password reset.");
        return;
      }
      setResult({
        message:
          data.message ||
          "If an account matches that email address, a password reset link has been sent.",
        devResetUrl: data.devResetUrl,
      });
    } catch {
      setError("Network error requesting password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminAuthShell
      securityLabel="ACCOUNT_RECOVERY // 15M_TOKEN"
      backHref="/admin/login"
      backLabel="Back to sign in"
    >
      {!result ? (
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">
              Reset password
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Enter your verified administrator email address to receive a single-use 15-minute reset link.
            </p>
          </div>

          {error && <FormAlert variant="error">{error}</FormAlert>}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-slate-800">
                Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              {submitting ? "Sending reset link..." : "Send password reset link"}
            </Button>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-950">
              Check your inbox
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{result.message}</p>
          </div>

          {result.devResetUrl && (
            <FormAlert variant="success" title="Local Development Reset Link">
              <a
                href={result.devResetUrl}
                className="block text-xs font-mono text-blue-700 underline break-all"
              >
                {result.devResetUrl}
              </a>
            </FormAlert>
          )}

          <Link
            href="/admin/login"
            className="min-h-[44px] inline-flex items-center text-sm font-medium text-slate-700 hover:text-slate-950 underline underline-offset-4"
          >
            Return to sign in
          </Link>
        </div>
      )}
    </AdminAuthShell>
  );
}
