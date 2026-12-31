"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Coins,
  HeartHandshake,
  Loader2,
  Radio,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

interface TransparencyData {
  monthlyTargetBdt: number;
  totalAlertCostBdt: number;
  totalAlertsSent: number;
  totalEmergencyRequests: number;
  fulfilledRequests: number;
  verifiedPartners: number;
  activeDonors: number;
  channelBreakdown: Array<{ channel: string; count: number; costBdt: number }>;
  sponsors: Array<{ name: string; benefit: string; city: string }>;
}

export default function TransparencyPage() {
  const [data, setData] = useState<TransparencyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<ApiResponse<TransparencyData>>(
          "/api/emergency/transparency",
          { auth: false }
        );
        if (active) setData(res.data);
      } catch {
        // Keep graceful fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] pr-3 text-sm text-[#009767]">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#009767] text-white">
                <ShieldCheck className="size-4" />
              </span>
              100% Open Operational Ledger
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800 md:text-5xl">
              Transparency & Community Sponsors
            </h1>
            <p className="mt-3 text-sm text-zinc-500 md:text-base">
              Blood matching on BloodLink is strictly non-commercial and free.
              Track live SMS/IVR alert costs, automated alerts dispatched, and
              diagnostic sponsors supporting verified donors.
            </p>
          </div>

          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : data ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <Coins className="size-5 text-[#009767]" />
                  <p className="mt-4 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                    ৳ {data.totalAlertCostBdt.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Alert Cost Spent (Monthly Target: ৳{" "}
                    {data.monthlyTargetBdt.toLocaleString()})
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <Radio className="size-5 text-rose-600" />
                  <p className="mt-4 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                    {data.totalAlertsSent.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Automated Donor Alerts Sent
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <Users className="size-5 text-rose-600" />
                  <p className="mt-4 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                    {data.activeDonors.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Active Donors Across Bangladesh
                  </p>
                </div>

                <div className="rounded-2xl border border-[#a4f4cf] bg-[#ecfdf5]/40 p-5">
                  <Building2 className="size-5 text-[#009767]" />
                  <p className="mt-4 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                    {data.verifiedPartners}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Verified Partner Blood Clubs
                  </p>
                </div>
              </div>

              {/* Channel Cost Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                  Tiered Alert Cost Breakdown (Cost-Optimized Pipeline)
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Tier 1 (Web Push & Telegram) is ৳0. Paid SMS (Tier 2) and IVR
                  Voice (Tier 3) only trigger when urgent slots remain unfilled.
                </p>

                {data.channelBreakdown.length === 0 ? (
                  <p className="mt-4 text-sm text-zinc-500">
                    No emergency alerts dispatched yet.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {data.channelBreakdown.map((ch) => (
                      <div
                        key={ch.channel}
                        className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <p className="text-xs font-semibold text-zinc-700">
                          {ch.channel}
                        </p>
                        <p className="mt-1 text-lg font-medium text-zinc-800">
                          {ch.count} alerts
                        </p>
                        <p className="text-xs text-[#009767]">
                          Cost: ৳ {ch.costBdt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Local Diagnostic Center Sponsors */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                      Donor Benefit Sponsors
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Local diagnostic centers supporting our voluntary blood
                      donors with health checkup discounts.
                    </p>
                  </div>
                  <Link
                    href="/funding"
                    className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500"
                  >
                    <HeartHandshake className="size-4" />
                    Support SMS / Server Costs
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {data.sponsors.map((sp) => (
                    <div
                      key={sp.name}
                      className="rounded-xl border border-[#a4f4cf] bg-[#ecfdf5]/30 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-zinc-800">{sp.name}</h3>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#009767]">
                          <CheckCircle2 className="size-3.5" />
                          {sp.city}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-zinc-600">
                        {sp.benefit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bangla Medical & Non-Commercial Disclaimer */}
              <div className="rounded-xl border border-rose-200 bg-[#fff1f2] p-5 text-sm text-zinc-700">
                <strong className="text-rose-700">গুরুত্বপূর্ণ ঘোষণা:</strong>{" "}
                BloodLink রক্ত কেনাবেচা করে না এবং কোনো কমিশন নেয় না। আমরা
                শুধুমাত্র জরুরি মুহূর্তে স্বেচ্ছাসেবী রক্তদাতা ও রোগীর পরিবারের
                মধ্যে যোগাযোগ স্থাপন করি। রক্তের সব ধরনের মেডিকেল স্ক্রিনিং ও
                ক্রস-ম্যাচিং সম্পূর্ণভাবে হাসপাতাল ও ব্লাড ব্যাংকের দায়িত্ব।
              </div>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
