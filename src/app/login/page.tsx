"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  HeartHandshake,
  Loader2,
  LogIn,
  Shield,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PasswordInput } from "@/components/ui/password-input";
import { useAuth } from "@/providers/auth-provider";

const DEMO_ACCOUNTS = [
  {
    role: "Admin",
    email: "muhammadsaifur25@gmail.com",
    password: "S123456789",
    icon: Shield,
    badgeClass: "border-rose-200 bg-[#fff1f2] text-rose-700",
  },
  {
    role: "Volunteer",
    email: "serpthinker25@gmail.com",
    password: "S123456789",
    icon: UserCheck,
    badgeClass: "border-[#bae6fd] bg-[#e6f7ff] text-[#0369a1]",
  },
  {
    role: "Donor",
    email: "developerzonebd123@gmail.com",
    password: "S123456789",
    icon: HeartHandshake,
    badgeClass: "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]",
  },
] as const;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function fillDemoAccount(account: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedDemo(account.role);
    setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
      const nextUrl = searchParams.get("next");
      router.push(nextUrl && nextUrl.startsWith("/") ? nextUrl : "/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-5"
    >
      {/* Quick Demo Credentials Autofill */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <p className="text-xs font-medium text-zinc-600">
          Quick Demo Login (click to autofill):
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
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

      {error && (
        <div className="rounded-lg border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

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

      <p className="text-center text-sm text-zinc-500">
        New to BloodLink?{" "}
        <Link
          href="/register"
          className="font-medium text-rose-600 hover:underline"
        >
          Register as a donor
        </Link>
      </p>
    </form>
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
              Access your dashboard, manage donation requests, or support the community.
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
