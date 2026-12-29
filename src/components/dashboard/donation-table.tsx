"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  Loader2,
  Pencil,
  Trash2,
  XCircle,
} from "lucide-react";
import type { DonationRequest, DonationStatus } from "@/types";

export const STATUS_BADGE_STYLES: Record<DonationStatus, string> = {
  pending: "border-[#fde68a] bg-[#fffbeb] text-[#b45309]",
  inprogress: "border-[#bae6fd] bg-[#e6f7ff] text-[#0369a1]",
  done: "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]",
  canceled: "border-[#fecdd3] bg-[#fff1f2] text-[#e11d48]",
};

interface DonationTableProps {
  requests: DonationRequest[];
  allowEditDelete?: boolean;
  onStatusChange?: (id: string, nextStatus: DonationStatus) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function DonationTable({
  requests,
  allowEditDelete = true,
  onStatusChange,
  onDelete,
}: DonationTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(
    null
  );

  async function handleStatus(id: string, status: DonationStatus) {
    if (!onStatusChange) return;
    setBusyId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget || !onDelete) return;
    setBusyId(deleteTarget._id);
    try {
      await onDelete(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-zinc-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3.5">Recipient</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Date & Time</th>
              <th className="px-4 py-3.5">Blood</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Donor Info</th>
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
                    <p className="text-xs text-zinc-500">{req.hospitalName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-zinc-600">
                    {req.recipientUpazila}, {req.recipientDistrict}
                  </td>
                  <td className="px-4 py-3.5 text-zinc-600">
                    <p>{req.donationDate}</p>
                    <p className="text-xs text-zinc-400">{req.donationTime}</p>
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
                  <td className="px-4 py-3.5 text-xs text-zinc-600">
                    {req.donorInfo ? (
                      <div>
                        <p className="font-medium text-zinc-700">
                          {req.donorInfo.name}
                        </p>
                        <p className="text-zinc-400">{req.donorInfo.email}</p>
                      </div>
                    ) : (
                      <span className="text-zinc-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {req.donationStatus === "inprogress" && onStatusChange && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatus(req._id, "done")}
                            className="inline-flex items-center gap-1 rounded-md border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-1 text-xs font-medium text-[#009767] hover:bg-emerald-100 disabled:opacity-50"
                          >
                            <Check className="size-3.5" />
                            Done
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleStatus(req._id, "canceled")}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-[#fff1f2] px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                          >
                            <XCircle className="size-3.5" />
                            Cancel
                          </button>
                        </>
                      )}

                      <Link
                        href={`/donation-requests/${req._id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                      >
                        <Eye className="size-3.5" />
                        View
                      </Link>

                      {allowEditDelete && (
                        <>
                          <Link
                            href={`/dashboard/edit-donation-request/${req._id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Link>
                          {onDelete && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(req)}
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-[#fff1f2] disabled:opacity-50"
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </button>
                          )}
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

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
              Delete Donation Request?
            </h3>
            <p className="mt-2 text-sm text-zinc-500">
              Are you sure you want to delete the blood request for{" "}
              <span className="font-medium text-zinc-700">
                {deleteTarget.recipientName}
              </span>{" "}
              ({deleteTarget.bloodGroup})? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === deleteTarget._id}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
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
    </>
  );
}
