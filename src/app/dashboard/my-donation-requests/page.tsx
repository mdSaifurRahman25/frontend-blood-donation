"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, PlusCircle } from "lucide-react";
import { DonationTable } from "@/components/dashboard/donation-table";
import { apiFetch } from "@/lib/api";
import type {
  ApiResponse,
  DonationRequest,
  DonationStatus,
  PaginationMeta,
} from "@/types";

const STATUS_FILTERS: Array<{ label: string; value: "all" | DonationStatus }> =
  [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "In Progress", value: "inprogress" },
    { label: "Done", value: "done" },
    { label: "Canceled", value: "canceled" },
  ];

export default function MyDonationRequestsPage() {
  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>(
    "all"
  );
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadRequests() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "6",
        });
        if (statusFilter !== "all") {
          params.set("status", statusFilter);
        }
        const res = await apiFetch<ApiResponse<DonationRequest[]>>(
          `/api/donation-requests/my?${params.toString()}`
        );
        if (active) {
          setRequests(res.data);
          if (res.meta) setMeta(res.meta);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your donation requests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadRequests();
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  async function handleStatusChange(id: string, nextStatus: DonationStatus) {
    const res = await apiFetch<ApiResponse<DonationRequest>>(
      `/api/donation-requests/${id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ donationStatus: nextStatus }),
      }
    );
    setRequests((prev) =>
      prev.map((item) => (item._id === id ? res.data : item))
    );
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/donation-requests/${id}`, { method: "DELETE" });
    setRequests((prev) => prev.filter((item) => item._id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Filter, update, or manage all blood donation requests you have created.
          </p>
        </div>

        <Link
          href="/dashboard/create-donation-request"
          className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
        >
          <PlusCircle className="size-4" />
          New Request
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_FILTERS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusFilter(tab.value);
                setPage(1);
              }}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-rose-600 bg-rose-600 text-white"
                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="size-6 animate-spin text-rose-600" />
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-zinc-500">
            No donation requests found for this filter.
          </p>
          <Link
            href="/dashboard/create-donation-request"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500"
          >
            <PlusCircle className="size-4" />
            Create Your First Request
          </Link>
        </div>
      ) : (
        <>
          <DonationTable
            requests={requests}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />

          {/* Pagination */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-zinc-600">
            <span>
              Page <strong>{meta.page}</strong> of{" "}
              <strong>{meta.totalPages}</strong> ({meta.total} total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
