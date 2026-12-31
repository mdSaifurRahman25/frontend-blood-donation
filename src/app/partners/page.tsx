"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

interface PartnerGroupItem {
  _id: string;
  name: string;
  slug: string;
  logoUrl: string;
  description: string;
  district: string;
  upazila: string;
  isVerified: boolean;
  totalMatches: number;
  donorCount: number;
}

export default function PartnersDirectoryPage() {
  const [groups, setGroups] = useState<PartnerGroupItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<ApiResponse<PartnerGroupItem[]>>(
          "/api/partner-groups",
          { auth: false }
        );
        if (active) setGroups(res.data);
      } catch {
        // Keep empty state gracefully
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
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Building2 className="size-4" />
              </span>
              B2B2C Volunteer Network
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800 md:text-5xl">
              Verified Partner Blood Clubs
            </h1>
            <p className="mt-3 text-sm text-zinc-500 md:text-base">
              Local Facebook blood groups, college clubs, and upazila volunteer
              organizations powered by BloodLink&apos;s automated matching tools.
            </p>
            <div className="mt-6">
              <Link
                href="/dashboard/partner-groups"
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                Register Your Club / Group (Free)
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : groups.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
              <p className="text-sm text-zinc-600">
                No verified partner groups listed yet. Be the first local blood
                club to launch your free co-branded portal!
              </p>
              <Link
                href="/dashboard/partner-groups"
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-slate-50"
              >
                Create Partner Portal
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {groups.map((g) => (
                <article
                  key={g._id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-rose-200"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                        {g.name}
                      </h2>
                      {g.isVerified && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-medium text-[#009767]">
                          <CheckCircle2 className="size-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                      <MapPin className="size-3.5 text-rose-500" />
                      {g.upazila}, {g.district}
                    </p>
                    {g.description && (
                      <p className="mt-3 line-clamp-2 text-sm text-zinc-600">
                        {g.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-zinc-100 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                      <Users className="size-3.5 text-rose-500" />
                      {g.donorCount} Active Donors
                    </span>
                    <Link
                      href={`/g/${g.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                    >
                      Open Portal
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
