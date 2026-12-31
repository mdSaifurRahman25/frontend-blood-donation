"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, PlusCircle } from "lucide-react";
import { AdminStatsView } from "@/components/dashboard/admin-stats-view";
import { DonationTable } from "@/components/dashboard/donation-table";
import { apiFetch } from "@/lib/api";
import { getPlatformRoleLabel } from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, DonationRequest, DonationStatus } from "@/types";

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [recentRequests, setRecentRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(user?.role === "donor");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== "donor") {
      return;
    }
    let active = true;
    async function loadRecent() {
      try {
        const res = await apiFetch<ApiResponse<DonationRequest[]>>(
          "/api/donation-requests/recent"
        );
        if (active) setRecentRequests(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load recent requests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadRecent();
    return () => {
      active = false;
    };
  }, [user?.role]);

  async function handleStatusChange(id: string, nextStatus: DonationStatus) {
    const res = await apiFetch<ApiResponse<DonationRequest>>(
      `/api/donation-requests/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ donationStatus: nextStatus }),
      }
    );
    setRecentRequests((prev) =>
      prev.map((item) => (item._id === id ? res.data : item))
    );
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/donation-requests/${id}`, { method: "DELETE" });
    setRecentRequests((prev) => prev.filter((item) => item._id !== id));
  }

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-[#fff1f2] to-white p-6 md:p-8">
        <span className="inline-flex rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-medium text-rose-700">
          {getPlatformRoleLabel(user.role)} Dashboard
        </span>
        <h1 className="mt-3 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800 md:text-4xl">
          Welcome back, {user.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-zinc-600">
          Track your recent blood donation requests, update statuses, or submit
          a new request for someone in urgent need.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
          >
            <PlusCircle className="size-4" />
            Create Donation Request
          </Link>
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-slate-50"
          >
            Manage Profile
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {(user.role === "admin" || user.role === "volunteer") && (
        <AdminStatsView />
      )}

      {user.role === "donor" && (
        <>
          {loading ? (
            <div className="flex h-40 items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="size-6 animate-spin text-rose-600" />
            </div>
          ) : recentRequests.length > 0 ? (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-[family-name:var(--font-urbanist)] text-2xl font-medium text-zinc-800">
                    Your Recent Donation Requests
                  </h2>
                  <p className="text-sm text-zinc-500">
                    Showing up to 3 most recent requests you submitted.
                  </p>
                </div>
                <Link
                  href="/dashboard/my-donation-requests"
                  className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-slate-50"
                >
                  View My All Request
                  <ArrowRight className="size-4" />
                </Link>
              </div>

              <DonationTable
                requests={recentRequests}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
