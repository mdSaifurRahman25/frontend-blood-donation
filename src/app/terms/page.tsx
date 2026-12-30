import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-700">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-3xl space-y-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              <ArrowLeft className="size-4" />
              Back to Home
            </Link>
            <div className="mt-5 inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <FileText className="size-4" />
              </span>
              <span>Platform Guidelines</span>
            </div>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800">
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Last updated: December 2026
            </p>
          </div>

          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8 text-sm leading-relaxed text-zinc-600">
            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                1. Strictly Voluntary & Non-Commercial
              </h2>
              <p>
                BloodLink is a voluntary blood donor coordination platform.
                Buying, selling, or requesting money in exchange for blood is
                strictly prohibited. Accounts found violating this policy will
                be permanently blocked by administrators.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                2. Medical Disclaimer
              </h2>
              <p>
                BloodLink only facilitates communication between donors and
                requesters. All medical screening, blood typing, cross-matching,
                and transfusion safety checks are the sole responsibility of the
                attending hospital or licensed blood bank.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                3. Accurate Information & Responsible Use
              </h2>
              <p>
                Users agree to submit genuine blood donation requests with
                accurate hospital details and to update request statuses
                promptly once a donation is completed or no longer needed.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                4. Community Funding
              </h2>
              <p>
                Optional financial contributions made via SSLCommerz on the
                Funding page support platform hosting, awareness drives, and
                community coordination, and are not payments for blood units.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
