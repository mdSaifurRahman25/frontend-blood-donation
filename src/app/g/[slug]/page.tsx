"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Droplet,
  Loader2,
  MapPin,
  UserPlus,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import { getClubRoleLabel, type MyClubMembershipItem } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse } from "@/types";

interface GroupPortalData {
  group: {
    _id: string;
    name: string;
    slug: string;
    logoUrl: string;
    description: string;
    district: string;
    upazila: string;
    isVerified: boolean;
    totalMatches: number;
  };
  stats: {
    totalDonors: number;
    eligibleDonors: number;
    bloodBreakdown: Array<{ bloodGroup: string; count: number }>;
  };
}

function PartnerGroupPortalInner() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const { user } = useAuth();

  const [data, setData] = useState<GroupPortalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [membership, setMembership] = useState<MyClubMembershipItem | null>(null);
  const [joining, setJoining] = useState(false);
  const [joinNotice, setJoinNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<ApiResponse<GroupPortalData>>(
          `/api/partner-groups/${encodeURIComponent(slug)}`,
          { auth: false }
        );
        if (active) setData(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Partner group not found."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!user || !slug) return;
    let active = true;
    async function loadMembership() {
      try {
        const res = await apiFetch<ApiResponse<MyClubMembershipItem[]>>(
          "/api/partner-groups/my-memberships"
        );
        if (active) {
          const found = res.data.find((m) => m.club?.slug === slug) ?? null;
          setMembership(found);
        }
      } catch {
        // ignore
      }
    }
    void loadMembership();
    return () => {
      active = false;
    };
  }, [user, slug]);

  async function handleJoinClub() {
    if (!slug) return;
    setJoining(true);
    setJoinNotice(null);
    setError(null);
    try {
      const res = await apiFetch<
        ApiResponse<{ _id: string; clubRole: MyClubMembershipItem["clubRole"]; status: MyClubMembershipItem["status"] }>
      >(`/api/partner-groups/${encodeURIComponent(slug)}/join`, {
        method: "POST",
      });
      setMembership({
        _id: res.data._id,
        clubRole: res.data.clubRole,
        status: res.data.status,
        createdAt: new Date().toISOString(),
        club: data
          ? {
              _id: data.group._id,
              name: data.group.name,
              slug: data.group.slug,
              type: "club",
              district: data.group.district,
              isVerified: data.group.isVerified,
            }
          : null,
      });
      setJoinNotice(res.message || "Join request submitted!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit join request.");
    } finally {
      setJoining(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-4xl space-y-8">
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="size-4" />
            All Partner Clubs
          </Link>

          {loading ? (
            <div className="flex h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : error || !data ? (
            <div className="rounded-2xl border border-rose-200 bg-[#fff1f2] p-8 text-center text-sm text-rose-700">
              {error || "Partner group not found."}
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-rose-200 bg-white p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {data.group.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#009767]">
                          <CheckCircle2 className="size-3.5" />
                          Verified Partner Club
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <MapPin className="size-3.5 text-rose-500" />
                        {data.group.upazila}, {data.group.district}
                      </span>
                    </div>
                    <h1 className="mt-3 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800 md:text-4xl">
                      {data.group.name}
                    </h1>
                    {data.group.description && (
                      <p className="mt-2 max-w-2xl text-sm text-zinc-600">
                        {data.group.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {user ? (
                      membership?.status === "approved" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#a4f4cf] bg-[#ecfdf5] px-4 py-3 text-sm font-medium text-[#009767]">
                          <CheckCircle2 className="size-4" />
                          {getClubRoleLabel(membership.clubRole)}
                        </span>
                      ) : membership?.status === "pending" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
                          <Clock className="size-4" />
                          Join Request Pending
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={joining}
                          onClick={() => void handleJoinClub()}
                          className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-800 hover:bg-slate-50 disabled:opacity-60"
                        >
                          {joining ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <UserPlus className="size-4 text-rose-600" />
                          )}
                          {membership?.status === "rejected"
                            ? "Re-apply to Join"
                            : "Join This Club"}
                        </button>
                      )
                    ) : (
                      <Link
                        href={`/login?next=${encodeURIComponent(`/g/${data.group.slug}`)}`}
                        className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-800 hover:bg-slate-50"
                      >
                        <UserPlus className="size-4 text-rose-600" />
                        Join This Club
                      </Link>
                    )}

                    <Link
                      href={`/emergency?group=${encodeURIComponent(data.group.slug)}`}
                      className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-3 text-sm font-medium text-white hover:bg-rose-500"
                    >
                      <AlertCircle className="size-4" />
                      Request Emergency Blood
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </div>

                {joinNotice && (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] px-4 py-2.5 text-sm text-[#009767]">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{joinNotice}</span>
                  </div>
                )}

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-zinc-500">Total Active Donors</p>
                    <p className="mt-1 flex items-center gap-2 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                      <Users className="size-5 text-rose-600" />
                      {data.stats.totalDonors}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#a4f4cf] bg-[#ecfdf5]/50 p-4">
                    <p className="text-xs text-[#009767]">
                      Eligible Today (120-Day Safe)
                    </p>
                    <p className="mt-1 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                      {data.stats.eligibleDonors}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-zinc-500">Successful Matches</p>
                    <p className="mt-1 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                      {data.group.totalMatches}
                    </p>
                  </div>
                </div>
              </div>

              {/* Blood Group Pool Breakdown (Privacy-safe: zero phone numbers exposed) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                  Club Blood Group Availability
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Donor phone numbers stay private and are shared only after a
                  donor accepts your verified emergency request.
                </p>

                {data.stats.bloodBreakdown.length === 0 ? (
                  <p className="mt-5 text-sm text-zinc-500">
                    No donors imported into this club yet.
                  </p>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {data.stats.bloodBreakdown.map((item) => (
                      <div
                        key={item.bloodGroup}
                        className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3"
                      >
                        <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                          <Droplet className="size-4 text-rose-600" />
                          {item.bloodGroup}
                        </span>
                        <span className="text-sm font-medium text-zinc-700">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PartnerGroupPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="size-7 animate-spin text-rose-600" />
        </div>
      }
    >
      <PartnerGroupPortalInner />
    </Suspense>
  );
}
