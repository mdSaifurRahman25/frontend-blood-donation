import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function PrivacyPolicyPage() {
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
                <ShieldCheck className="size-4" />
              </span>
              <span>Legal & Privacy</span>
            </div>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Last updated: December 2026
            </p>
          </div>

          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8 text-sm leading-relaxed text-zinc-600">
            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                1. Information We Collect
              </h2>
              <p>
                When you register on BloodLink, we collect your name, email
                address, blood group, district, upazila, and an optional profile
                photo uploaded via imgBB. When you submit a blood donation
                request, we store the recipient details, hospital name, address,
                and requested schedule solely to coordinate blood donation.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                2. How We Use Your Information
              </h2>
              <p>
                Your profile details enable patients and coordinators to find
                compatible active donors by blood group and location across
                Bangladesh. We never sell, rent, or trade donor information to
                third-party advertisers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                3. Account Security & Payments
              </h2>
              <p>
                Passwords are stored using strong cryptographic hashing
                (bcrypt). Community funding transactions are processed securely
                through SSLCommerz; BloodLink does not store your card, mobile
                banking PIN, or payment credentials.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                4. Your Rights & Contact
              </h2>
              <p>
                You may update your donor profile details anytime from your
                Dashboard. If you have privacy questions or wish to request
                account removal, please reach out through our{" "}
                <Link
                  href="/#contact"
                  className="font-medium text-rose-600 hover:underline"
                >
                  Contact Us
                </Link>{" "}
                section.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
