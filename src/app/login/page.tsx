"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, LogIn } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/providers/auth-provider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700">
          Password
        </label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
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
