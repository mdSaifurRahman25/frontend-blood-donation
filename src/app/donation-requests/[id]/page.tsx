"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  Hospital,
  Loader2,
  MapPin,
  User as UserIcon,
} from "lucide-react";
import { PrivateRoute } from "@/components/auth/private-route";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { STATUS_BADGE_STYLES } from "@/components/dashboard/donation-table";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, DonationRequest } from "@/types";

function DonationRequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const { user } = useAuth();
  const id = params?.id;

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function loadDetails() {
      try {
        const res = await apiFetch<ApiResponse<DonationRequest>>(
          `/api/donation-requests/${id}`
        );
        if (active) setRequest(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load request details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadDetails();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleConfirmDonate() {
    if (!id) return;
    setConfirming(true);
    setError(null);
    try {
      const res = await apiFetch<ApiResponse<DonationRequest>>(
        `/api/donation-requests/${id}/donate`,
        { method: "PATCH" }
      );
      setRequest(res.data);
      setModalOpen(false);
      setSuccessMsg(
        "Thank you! Your donation is confirmed and this request is now In Progress."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not confirm donation."
      );
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-3xl space-y-6">
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="size-4" />
            Back to Pending Requests
          </Link>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] px-4 py-3 text-sm text-[#009767]">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="flex h-60 items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : !request ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-zinc-500">
              Donation request not found.
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-6">
                <div>
                  <span
                    className={`inline-flex rounded-full border px-3 py-0.5 text-xs font-medium capitalize ${
                      STATUS_BADGE_STYLES[request.donationStatus]
                    }`}
                  >
                    {request.donationStatus}
                  </span>
                  <h1 className="mt-3 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800">
                    {request.recipientName}
                  </h1>
                  <p className="mt-1 text-sm text-zinc-500">
                    Requested by {request.requesterName} ({request.requesterEmail})
                  </p>
                </div>

                <div className="flex flex-col items-center rounded-xl border border-rose-200 bg-[#fff1f2] px-5 py-3">
                  <Droplet className="size-5 text-rose-600" />
                  <span className="mt-1 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-rose-700">
                    {request.bloodGroup}
                  </span>
                  <span className="text-[11px] text-rose-600">Blood Group</span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    <Hospital className="size-3.5 text-rose-500" />
                    Hospital & Address
                  </p>
                  <p className="mt-2 font-medium text-zinc-800">
                    {request.hospitalName}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {request.fullAddress}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                    <MapPin className="size-3.5 text-rose-500" />
                    Location & Schedule
                  </p>
                  <p className="mt-2 font-medium text-zinc-800">
                    {request.recipientUpazila}, {request.recipientDistrict}
                  </p>
                  <div className="mt-1 flex items-center gap-4 text-sm text-zinc-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-3.5 text-zinc-400" />
                      {request.donationDate}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-3.5 text-zinc-400" />
                      {request.donationTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Request Message
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-700">
                  {request.requestMessage}
                </p>
              </div>

              {request.donorInfo && (
                <div className="rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] p-4">
                  <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#009767]">
                    <UserIcon className="size-3.5" />
                    Assigned Donor
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-zinc-800">
                    {request.donorInfo.name} · {request.donorInfo.email}
                  </p>
                </div>
              )}

              {request.donationStatus === "pending" && (
                <div className="flex justify-end pt-2">
                  {user && user._id === request.requesterId ? (
                    <span className="rounded-lg border border-zinc-200 bg-slate-50 px-4 py-2 text-xs font-medium text-zinc-500">
                      You created this blood donation request.
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-6 py-3 text-sm font-medium text-white hover:bg-rose-500"
                    >
                      <HeartHandshake className="size-4" />
                      Donate Blood
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />

      {/* Confirm Donate Modal */}
      {modalOpen && user && request && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div>
              <h2 className="font-[family-name:var(--font-urbanist)] text-2xl font-medium text-zinc-800">
                Confirm Blood Donation
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Confirm your details to pledge donation for{" "}
                <strong className="text-zinc-700">
                  {request.recipientName}
                </strong>{" "}
                ({request.bloodGroup}).
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-500">
                  Donor Name
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={user.name}
                  className="mt-1 w-full rounded-md border border-zinc-200 bg-slate-100 px-3.5 py-2 text-sm text-zinc-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500">
                  Donor Email
                </label>
                <input
                  type="email"
                  readOnly
                  disabled
                  value={user.email}
                  className="mt-1 w-full rounded-md border border-zinc-200 bg-slate-100 px-3.5 py-2 text-sm text-zinc-700"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirming}
                onClick={handleConfirmDonate}
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {confirming && <Loader2 className="size-4 animate-spin" />}
                Confirm Donation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <PrivateRoute>
      <DonationRequestDetailsContent />
    </PrivateRoute>
  );
}
