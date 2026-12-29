"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

function SuccessCard() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId");

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#a4f4cf] bg-white p-8 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#ecfdf5] text-[#009767]">
        <CheckCircle2 className="size-7" />
      </div>
      <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800">
        Thank You for Your Support!
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Your contribution has been verified and added to BloodLink community
        funding.
      </p>
      {tranId && (
        <p className="mt-4 rounded-lg border border-zinc-200 bg-slate-50 px-3 py-2 font-mono text-xs text-zinc-600">
          Transaction ID: {tranId}
        </p>
      )}
      <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <Link
          href="/funding"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
        >
          View Funding List
          <ArrowRight className="size-4" />
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-slate-50"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function FundingSuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#ecfdf5]/60 via-white to-white pt-32 pb-16 px-4">
        <Suspense
          fallback={
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-[#009767]" />
            </div>
          }
        >
          <SuccessCard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
