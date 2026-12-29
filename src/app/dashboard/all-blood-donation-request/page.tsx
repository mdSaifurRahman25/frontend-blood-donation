"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import { PrivateRoute } from "@/components/auth/private-route";
import { STATUS_BADGE_STYLES } from "@/components/dashboard/donation-table";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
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

const ALL_STATUSES: DonationStatus[] = [
  "pending",
  "inprogress",
  "done",
  "canceled",
];

function AllBloodDonationRequestsContent() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>(
    "all"
  );
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null
  );

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
        });
        if (statusFilter !== "all") params.set("status", statusFilter);

        const res = await apiFetch<ApiResponse<DonationRequest[]>>(
          `/api/donation-requests/all?${params.toString()}`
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
              : "Failed to load blood donation requests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAll();
    return () => {
      active = false;
    };
  }, [page, statusFilter]);

  async function handleStatusUpdate(id: string, nextStatus: DonationStatus) {
    setBusyId(id);
    setError(null);
    try {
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
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || !isAdmin) return;
    setBusyId(deleteTarget._id);
    try {
      await apiFetch(`/api/donation-requests/${deleteTarget._id}`, {
        method: "DELETE",
      });
      setRequests((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete request."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
          All Blood Donation Requests
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {isAdmin
            ? "Full administrative view to filter, update status, edit, or delete any request."
            : "Volunteer view to filter requests and update donation statuses."}
        </p>
      </div>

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
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-zinc-500">
          No blood donation requests match this status filter.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-zinc-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-4 py-3.5">Recipient</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-4 py-3.5">Blood</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Update Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {requests.map((req) => {
                  const isBusy = busyId === req._id;
                  return (
                    <tr key={req._id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-zinc-800">
                          {req.recipientName}
                        </p>
                        <p className="text-xs text-zinc-400">
                          By {req.requesterName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600">
                        {req.recipientUpazila}, {req.recipientDistrict}
                      </td>
                      <td className="px-4 py-3.5 text-zinc-600">
                        <p>{req.donationDate}</p>
                        <p className="text-xs text-zinc-400">
                          {req.donationTime}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          {req.bloodGroup}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                            STATUS_BADGE_STYLES[req.donationStatus]
                          }`}
                        >
                          {req.donationStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          disabled={isBusy}
                          value={req.donationStatus}
                          onChange={(e) =>
                            handleStatusUpdate(
                              req._id,
                              e.target.value as DonationStatus
                            )
                          }
                          className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 outline-none focus:border-rose-500 disabled:opacity-50"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/donation-requests/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                          >
                            <Eye className="size-3.5" />
                            View
                          </Link>

                          {isAdmin && (
                            <>
                              <Link
                                href={`/dashboard/edit-donation-request/${req._id}`}
                                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                              >
                                <Pencil className="size-3.5" />
                                Edit
                              </Link>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setDeleteTarget(req)}
                                className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-[#fff1f2]"
                              >
                                <Trash2 className="size-3.5" />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-zinc-600">
            <span>
              Page <strong>{meta.page}</strong> of{" "}
              <strong>{meta.totalPages}</strong> ({meta.total} requests)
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

      {deleteTarget && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
              Delete Donation Request?
            </h3>
            <p className="mt-2 text-sm text-zinc-500">
              Permanently remove the request for{" "}
              <strong>{deleteTarget.recipientName}</strong> (
              {deleteTarget.bloodGroup})?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500"
              >
                {busyId === deleteTarget._id && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AllBloodDonationRequestsPage() {
  return (
    <PrivateRoute allowedRoles={["admin", "volunteer"]}>
      <AllBloodDonationRequestsContent />
    </PrivateRoute>
  );
}
