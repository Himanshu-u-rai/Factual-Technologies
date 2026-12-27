'use client';

import React, { Suspense, useState, useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import {
  PiDeviceMobileCameraDuotone as Smartphone,
  PiWarningCircleDuotone as AlertCircle,
} from "react-icons/pi";
import AdminAuthShell from "@/components/admin/AdminAuthShell";
import Button from "@/components/ui/Button";
import { ShowcaseImage } from "@/components/ui/EditorialMedia";
import { FormAlert, Input } from "@/components/ui/FormControls";
import { hydrateAdminStore } from "@/lib/admin-store";
import { invalidateSiteStore } from "@/lib/site-store";

type AuthStep =
  | { step: "idle" }
  | { step: "loading" }
  | { step: "credentials_error"; message: string; needsVerification?: boolean }
  | { step: "locked_out"; remainingSeconds: number }
  | { step: "awaiting_2fa"; challengeToken: string; code: string }
  | { step: "2fa_error"; challengeToken: string; code: string; message: string };

function LoginStatusBanner() {
  const searchParams = useSearchParams();
  const verified = searchParams.get("verified") === "1";
  const reset = searchParams.get("reset") === "1";
  const reason = searchParams.get("reason");

  if (verified) {
    return (
      <FormAlert variant="success">
        Email verified and one-time admin setup locked. Sign in to access your console.
      </FormAlert>
    );
  }
  if (reset) {
    return (
      <FormAlert variant="success">
        Password updated successfully. Sign in with your new password.
      </FormAlert>
    );
  }
  if (reason === "timeout") {
    return (
      <FormAlert variant="warning">
        Your previous session expired due to inactivity. Please sign in again.
      </FormAlert>
    );
  }
  return null;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [auth, setAuth] = useState<AuthStep>({ step: "idle" });
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [hasPendingAdmin, setHasPendingAdmin] = useState(false);
  const [resendState, setResendState] = useState<{
    loading: boolean;
    message?: string;
    devUrl?: string;
  }>({ loading: false });
  const mountedRef = useRef(true);

  useEffect(() => {
    document.title = "Admin Sign In | Factual Technologies";
    mountedRef.current = true;

    const bootstrapAuthState = async () => {
      try {
        const [setupRes, rateRes] = await Promise.all([
          fetch("/api/auth/setup", { cache: "no-store" }),
          fetch("/api/auth/login", { cache: "no-store" }),
        ]);

        if (!mountedRef.current) return;

        if (setupRes.ok) {
          const setupData = (await setupRes.json()) as {
            initialized?: boolean;
            hasPendingAdmin?: boolean;
          };
          if (!setupData.initialized && !setupData.hasPendingAdmin) {
            router.replace("/admin/setup");
            return;
          }
          setHasPendingAdmin(Boolean(setupData.hasPendingAdmin));
        }

        if (rateRes.ok) {
          const rateData = (await rateRes.json()) as {
            isLocked?: boolean;
            remainingSeconds?: number;
          };
          if (rateData.isLocked && (rateData.remainingSeconds ?? 0) > 0) {
            setAuth({
              step: "locked_out",
              remainingSeconds: rateData.remainingSeconds!,
            });
          }
        }
      } catch (err) {
        console.error("Failed to check setup state:", err);
      } finally {
        if (mountedRef.current) setCheckingSetup(false);
      }
    };

    void bootstrapAuthState();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAuth((prev) =>
          prev.step === "awaiting_2fa" || prev.step === "2fa_error"
            ? { step: "idle" }
            : prev
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      mountedRef.current = false;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  // Countdown lockout seconds client-side while server enforces PostgreSQL timer
  useEffect(() => {
    if (auth.step !== "locked_out") return;
    const delayMs = auth.remainingSeconds <= 0 ? 0 : 1000;
    const timer = setTimeout(() => {
      setAuth((prev) =>
        prev.step === "locked_out"
          ? prev.remainingSeconds <= 1
            ? { step: "idle" }
            : { step: "locked_out", remainingSeconds: prev.remainingSeconds - 1 }
          : prev
      );
    }, delayMs);
    return () => clearTimeout(timer);
  }, [auth]);

  const handleResendVerification = async () => {
    if (resendState.loading) return;
    setResendState({ loading: true });
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() || undefined }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        email?: string;
        error?: string;
        devVerificationUrl?: string;
      };
      if (!res.ok) {
        setResendState({ loading: false, message: data.error || "Unable to resend verification link." });
        return;
      }
      setResendState({
        loading: false,
        message: `Verification link dispatched to ${data.email || "pending administrator"}.`,
        devUrl: data.devVerificationUrl,
      });
    } catch {
      setResendState({ loading: false, message: "Network error while resending verification." });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (auth.step === "locked_out") return;

    if (!email.trim() || !password.trim()) {
      setAuth({
        step: "credentials_error",
        message: "Please enter both your email and password.",
      });
      return;
    }

    setAuth({ step: "loading" });

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: email.trim(),
          password,
          remember,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        remainingSeconds?: number;
        needsVerification?: boolean;
        requires2FA?: boolean;
        challengeToken?: string;
      };

      if (!mountedRef.current) return;

      if (res.status === 429 && (data.remainingSeconds ?? 0) > 0) {
        setAuth({
          step: "locked_out",
          remainingSeconds: data.remainingSeconds!,
        });
        return;
      }

      if (data.requires2FA && data.challengeToken) {
        setAuth({
          step: "awaiting_2fa",
          challengeToken: data.challengeToken,
          code: "",
        });
        return;
      }

      if (!res.ok) {
        setAuth({
          step: "credentials_error",
          message: data.error || "Invalid email or password.",
          needsVerification: Boolean(data.needsVerification),
        });
        return;
      }

      await hydrateAdminStore(true);
      invalidateSiteStore();
      router.push("/admin");
    } catch {
      if (mountedRef.current) {
        setAuth({
          step: "credentials_error",
          message: "Unable to complete sign in right now. Please try again.",
        });
      }
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (auth.step !== "awaiting_2fa" && auth.step !== "2fa_error") return;

    const { challengeToken, code } = auth;
    if (!code.trim()) {
      setAuth({
        step: "2fa_error",
        challengeToken,
        code,
        message: "Please enter your 6-digit verification code.",
      });
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          challengeToken,
          totpCode: code.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        remainingSeconds?: number;
      };

      if (res.status === 429 && (data.remainingSeconds ?? 0) > 0) {
        setAuth({
          step: "locked_out",
          remainingSeconds: data.remainingSeconds!,
        });
        return;
      }

      if (!res.ok) {
        setAuth({
          step: "2fa_error",
          challengeToken,
          code,
          message: data.error || "Invalid verification code.",
        });
        return;
      }

      await hydrateAdminStore(true);
      invalidateSiteStore();
      router.push("/admin");
    } catch {
      setAuth({
        step: "2fa_error",
        challengeToken,
        code,
        message: "Network error verifying 2FA code.",
      });
    }
  };

  const is2FAOpen = auth.step === "awaiting_2fa" || auth.step === "2fa_error";
  const twoFactorCode = is2FAOpen ? auth.code : "";

  if (checkingSetup) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-7 h-7 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <AdminAuthShell
        securityLabel="ADMIN_WORKSPACE // ENCRYPTED_SESSION"
        aside={
          <div className="space-y-6">
            <ShowcaseImage
              src="/images/engineering-pair.jpg"
              alt="Engineers collaborating at the studio desk"
              ratio="4/3"
            />
            <div className="space-y-2 max-w-md">
              <p className="text-base font-semibold text-slate-950">
                Factual Technologies Workspace
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Manage homepage content, engineering case studies, client inquiries, and site revision history from one PostgreSQL-backed console.
              </p>
            </div>
          </div>
        }
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
              Admin sign in
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Enter your administrator email and password to continue.
            </p>
          </div>

          <Suspense fallback={null}>
            <LoginStatusBanner />
          </Suspense>

          {hasPendingAdmin && (
            <FormAlert variant="warning" title="Administrator email verification pending">
              <p className="leading-relaxed">
                Verify the initial administrator email address before signing in. Need a fresh link or want to register with a different email?
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handleResendVerification}
                  disabled={resendState.loading}
                >
                  {resendState.loading ? "Sending..." : "Resend verification"}
                </Button>
                <Link
                  href="/admin/setup"
                  className="min-h-[36px] inline-flex items-center px-2 font-medium underline underline-offset-4 text-amber-900 hover:text-amber-950"
                >
                  Restart setup
                </Link>
              </div>
              {resendState.message && (
                <p className="text-[11px] font-medium text-amber-950 pt-1">
                  {resendState.message}
                </p>
              )}
              {resendState.devUrl && (
                <div className="mt-2 p-2.5 rounded-lg bg-white border border-amber-200 space-y-1">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    Local Dev Verification Link
                  </span>
                  <a
                    href={resendState.devUrl}
                    className="text-xs font-medium text-blue-700 underline break-all"
                  >
                    {resendState.devUrl}
                  </a>
                </div>
              )}
            </FormAlert>
          )}

          {auth.step === "locked_out" && (
            <FormAlert variant="error" title="Sign-in temporarily paused">
              Too many failed attempts. Try again in{" "}
              <span className="font-semibold tabular-nums">{auth.remainingSeconds}s</span>.
            </FormAlert>
          )}

          {auth.step === "credentials_error" && (
            <FormAlert variant="error">
              <div className="space-y-1.5">
                <p>{auth.message}</p>
                {auth.needsVerification && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    className="text-xs font-semibold underline text-rose-800 cursor-pointer"
                  >
                    Resend verification email
                  </button>
                )}
              </div>
            </FormAlert>
          )}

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
                disabled={auth.step === "locked_out"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="password" className="block text-sm font-medium text-slate-800">
                  Password
                </label>
                <Link
                  href="/admin/forgot-password"
                  className="text-xs font-medium text-slate-600 hover:text-blue-700 underline underline-offset-4"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                disabled={auth.step === "locked_out"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </div>

            <div className="flex items-center pt-1">
              <label className="min-h-[44px] flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-600 cursor-pointer"
                />
                <span className="text-sm text-slate-600">
                  Keep me signed in on this browser
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={auth.step === "loading" || auth.step === "locked_out"}
              className="w-full"
            >
              {auth.step === "loading" ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </Button>
          </form>

          <p className="text-xs text-slate-500 leading-relaxed pt-3 border-t border-slate-100">
            Authenticator 2FA, session timeouts, and SMTP alerts can be managed from Platform Settings inside the console.
          </p>
        </div>
      </AdminAuthShell>

      {is2FAOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-950 font-bold text-base">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <span>Two-factor verification</span>
              </div>
              <button
                type="button"
                onClick={() => setAuth({ step: "idle" })}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer rounded-lg"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Enter the 6-digit code from your enrolled authenticator app.
            </p>

            <form onSubmit={handleVerify2FA} className="space-y-4">
              <div>
                <Input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={twoFactorCode}
                  onChange={(e) =>
                    setAuth((prev) =>
                      prev.step === "awaiting_2fa" || prev.step === "2fa_error"
                        ? { ...prev, code: e.target.value }
                        : prev
                    )
                  }
                  placeholder="000000"
                  className="text-center text-2xl font-mono tracking-widest bg-slate-50 focus:bg-white min-h-[50px]"
                />
              </div>

              {auth.step === "2fa_error" && (
                <p className="text-xs text-rose-600 flex items-center gap-1.5 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{auth.message}</span>
                </p>
              )}

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setAuth({ step: "idle" })}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="flex-1"
                >
                  Verify
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
