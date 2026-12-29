"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, XCircle } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

function FailCard() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const tranId = searchParams.get("tranId");

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center">
      <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#fff1f2] text-rose-600">
        <XCircle className="size-7" />
      </div>
      <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800">
        {reason === "canceled" ? "Payment Canceled" : "Payment Failed"}
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        {reason === "canceled"
          ? "You canceled the payment session. No amount was charged."
          : "We could not complete your payment. Please try again."}
      </p>
      {tranId && (
        <p className="mt-4 rounded-lg border border-zinc-200 bg-slate-50 px-3 py-2 font-mono text-xs text-zinc-600">
          Reference: {tranId}
        </p>
      )}
      <div className="mt-6 flex justify-center">
        <Link
          href="/funding"
          className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
        >
          <ArrowLeft className="size-4" />
          Back to Funding
        </Link>
      </div>
    </div>
  );
}

export default function FundingFailPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-32 pb-16 px-4">
        <Suspense
          fallback={
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-rose-600" />
            </div>
          }
        >
          <FailCard />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
