"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  HeartHandshake,
  Loader2,
  LogIn,
  Mail,
  Phone,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PasswordInput } from "@/components/ui/password-input";
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse } from "@/types";

const DEMO_ACCOUNTS = [
  {
    role: "Super Admin",
    email: "muhammadsaifur25@gmail.com",
    password: "S123456789",
    icon: Shield,
    badgeClass: "border-rose-200 bg-[#fff1f2] text-rose-700",
  },
  {
    role: "Platform Volunteer",
    email: "serpthinker25@gmail.com",
    password: "S123456789",
    icon: UserCheck,
    badgeClass: "border-[#bae6fd] bg-[#e6f7ff] text-[#0369a1]",
  },
  {
    role: "Member",
    email: "developerzonebd123@gmail.com",
    password: "S123456789",
    icon: HeartHandshake,
    badgeClass: "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]",
  },
  {
    role: "Club Admin",
    email: "clubadmin@bloodlink.bd",
    password: "S123456789",
    icon: Building2,
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
  },
  {
    role: "Club Volunteer",
    email: "clubvolunteer@bloodlink.bd",
    password: "S123456789",
    icon: Users,
    badgeClass: "border-violet-200 bg-violet-50 text-violet-700",
  },
] as const;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, loginWithMobileOtp } = useAuth();
  const queryError = searchParams.get("error");
  const nextUrl = searchParams.get("next");

  const [mode, setMode] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);

  // Mobile OTP Login state
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(queryError);

  function fillDemoAccount(account: (typeof DEMO_ACCOUNTS)[number]) {
    setMode("email");
    setEmail(account.email);
    setPassword(account.password);
    setSelectedDemo(account.role);
    setError(null);
  }

  async function handleEmailSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
      router.push(nextUrl && nextUrl.startsWith("/") ? nextUrl : "/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ phone: string; previewOtp?: string }>
      >("/api/emergency/send-otp", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ phone: phone.trim() }),
      });
      setOtpSent(true);
      setPreviewOtp(res.data.previewOtp ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOtpLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await loginWithMobileOtp(phone.trim(), otpCode.trim());
      router.push(nextUrl && nextUrl.startsWith("/") ? nextUrl : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired OTP.");
    } finally {
      setSubmitting(false);
    }
  }

  const googleLoginHref = `${API_BASE_URL}/api/auth/google${
    nextUrl ? `?next=${encodeURIComponent(nextUrl)}` : ""
  }`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-5">
      {/* Google OAuth Button */}
      <a
        href={googleLoginHref}
        className="flex w-full items-center justify-center gap-2.5 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-slate-50"
      >
        <GoogleIcon />
        Continue with Google
      </a>

      <div className="relative flex items-center justify-center">
        <span className="w-full border-t border-zinc-200" />
        <span className="bg-white px-3 text-xs text-zinc-400">or</span>
        <span className="w-full border-t border-zinc-200" />
      </div>

      {/* Mode Switcher: Email/Password vs Mobile OTP */}
      <div className="grid grid-cols-2 rounded-lg border border-zinc-200 bg-slate-50 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("email");
            setError(null);
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
            mode === "email"
              ? "bg-white text-zinc-900 shadow-2xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Mail className="size-3.5" />
          Email & Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("otp");
            setError(null);
          }}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-medium transition-colors ${
            mode === "otp"
              ? "bg-white text-zinc-900 shadow-2xs"
              : "text-zinc-500 hover:text-zinc-800"
          }`}
        >
          <Phone className="size-3.5" />
          Mobile OTP
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {mode === "email" ? (
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {/* Quick Demo Credentials Autofill */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-zinc-500">
              Quick Demo Login (click to autofill):
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const active = selectedDemo === acc.role;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => fillDemoAccount(acc)}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-center transition-colors ${
                      active
                        ? "border-rose-500 bg-white ring-1 ring-rose-500/30"
                        : "border-zinc-200 bg-white hover:border-rose-200 hover:bg-rose-50/40"
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${acc.badgeClass}`}
                    >
                      <Icon className="size-3" />
                      {acc.role}
                    </span>
                    <span className="w-full truncate text-[10px] text-zinc-400">
                      {acc.email}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSelectedDemo(null);
              }}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Password
            </label>
            <PasswordInput
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setSelectedDemo(null);
              }}
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleOtpLogin} className="space-y-4">
          <p className="text-xs text-zinc-500">
            Enter your Bangladesh mobile number to sign in instantly without a
            password. New numbers automatically create a verified donor account.
          </p>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Mobile Number (BD)
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="flex-1 rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
              />
              <button
                type="button"
                disabled={submitting || !phone.trim()}
                onClick={() => void handleSendOtp()}
                className="rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {otpSent ? "Resend" : "Send OTP"}
              </button>
            </div>
          </div>

          {otpSent && (
            <>
              {previewOtp && (
                <p className="rounded-lg border border-[#a4f4cf] bg-[#ecfdf5] px-3 py-2 text-xs font-medium text-[#009767]">
                  Sandbox OTP Code:{" "}
                  <strong className="font-mono text-sm">{previewOtp}</strong>
                </p>
              )}

              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length < 6}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify & Sign In
                    <ArrowRight className="size-4" />
                  </>
                )}
              </button>
            </>
          )}
        </form>
      )}

      <p className="text-center text-sm text-zinc-500">
        New to BloodLink?{" "}
        <Link
          href="/register"
          className="font-medium text-rose-600 hover:underline"
        >
          Register as a donor
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-md">
          <div className="mb-8 text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <LogIn className="size-4" />
              </span>
              Welcome Back
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800 md:text-4xl">
              Sign in to BloodLink
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Sign in with Google, Email & Password, or Mobile OTP.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
                <Loader2 className="size-6 animate-spin text-rose-600" />
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
