"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplet,
  Hospital,
  Loader2,
  MapPin,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, DonationRequest, PaginationMeta } from "@/types";

export default function PublicDonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPending() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<ApiResponse<DonationRequest[]>>(
          `/api/donation-requests/pending?page=${page}&limit=12`,
          { auth: false }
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
              : "Failed to load pending donation requests."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadPending();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Droplet className="size-4" />
              </span>
              Urgent Blood Needed
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800 md:text-5xl">
              Pending Blood Donation Requests
            </h1>
            <p className="mt-3 text-sm text-zinc-500 md:text-base">
              Browse verified pending requests across Bangladesh. View full
              details to step forward and confirm a donation.
            </p>
          </div>

          {error && (
            <div className="mx-auto max-w-xl rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-center text-sm text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex h-56 items-center justify-center">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : requests.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm text-zinc-500">
                There are no pending blood donation requests right now.
              </p>
              <Link
                href="/search"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                Search Registered Donors
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {requests.map((req) => (
                  <article
                    key={req._id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-colors hover:border-rose-200"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                            Recipient
                          </p>
                          <h2 className="mt-0.5 text-lg font-medium text-zinc-800">
                            {req.recipientName}
                          </h2>
                        </div>
                        <span className="inline-flex shrink-0 items-center justify-center rounded-full border border-rose-200 bg-[#fff1f2] px-3 py-1 text-sm font-semibold text-rose-700">
                          {req.bloodGroup}
                        </span>
                      </div>

                      <div className="mt-4 space-y-2 text-sm text-zinc-600">
                        <p className="flex items-center gap-2">
                          <MapPin className="size-4 shrink-0 text-rose-500" />
                          <span>
                            {req.recipientUpazila}, {req.recipientDistrict}
                          </span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Hospital className="size-4 shrink-0 text-zinc-400" />
                          <span className="truncate">{req.hospitalName}</span>
                        </p>
                        <div className="flex items-center gap-4 pt-1 text-xs text-zinc-500">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="size-3.5 text-zinc-400" />
                            {req.donationDate}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="size-3.5 text-zinc-400" />
                            {req.donationTime}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 border-t border-zinc-100 pt-4">
                      <Link
                        href={`/donation-requests/${req._id}`}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500"
                      >
                        View Details
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {meta.totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-zinc-600">
                  <span>
                    Page <strong>{meta.page}</strong> of{" "}
                    <strong>{meta.totalPages}</strong> ({meta.total} pending
                    requests)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="size-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={page >= meta.totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(meta.totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-40"
                    >
                      Next
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
