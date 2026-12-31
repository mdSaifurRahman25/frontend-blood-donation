"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Droplet,
  Loader2,
  MapPin,
  Search,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BD_DISTRICTS } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { BLOOD_GROUPS, type ApiResponse, type User } from "@/types";

function DistrictDonorsInner() {
  const params = useParams<{ district: string }>();
  const rawSlug = decodeURIComponent(params?.district ?? "");
  const matchedDistrict = BD_DISTRICTS.find(
    (d) => d.name.toLowerCase() === rawSlug.toLowerCase()
  );
  const districtName = matchedDistrict?.name ?? rawSlug;

  const [donors, setDonors] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!districtName) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<ApiResponse<User[]>>(
          `/api/users/search?district=${encodeURIComponent(districtName)}`,
          { auth: false }
        );
        if (active) setDonors(res.data);
      } catch {
        // Keep empty gracefully
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [districtName]);

  const countsByGroup = BLOOD_GROUPS.map((bg) => ({
    bloodGroup: bg,
    count: donors.filter((d) => d.bloodGroup === bg).length,
  }));

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-5xl space-y-8">
          <Link
            href="/donors"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="size-4" />
            All 64 Districts
          </Link>

          <div className="rounded-2xl border border-rose-200 bg-white p-6 md:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fff1f2] px-3 py-1 text-xs font-medium text-rose-700">
              <MapPin className="size-3.5" />
              {matchedDistrict?.division || "Bangladesh"} Division
            </span>
            <h1 className="mt-3 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800 md:text-4xl">
              Blood Donors in {districtName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-500">
              Privacy-protected donor availability in {districtName}. Personal
              phone numbers are never publicly exposed—submit an emergency
              request to alert eligible donors directly.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/emergency"
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                <AlertCircle className="size-4" />
                Send Emergency Alert in {districtName}
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-slate-50"
              >
                <Search className="size-4 text-rose-600" />
                Filter by Upazila
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {countsByGroup.map((item) => (
                <div
                  key={item.bloodGroup}
                  className="rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                      <Droplet className="size-4 text-rose-600" />
                      {item.bloodGroup}
                    </span>
                    <span className="rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2 py-0.5 text-[11px] font-medium text-[#009767]">
                      Active
                    </span>
                  </div>
                  <p className="mt-3 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                    {item.count}
                  </p>
                  <p className="text-xs text-zinc-500">
                    Registered in {districtName}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function DistrictDonorsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="size-7 animate-spin text-rose-600" />
        </div>
      }
    >
      <DistrictDonorsInner />
    </Suspense>
  );
}
