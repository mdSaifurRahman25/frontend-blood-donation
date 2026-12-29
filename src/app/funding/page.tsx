"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  HeartHandshake,
  Loader2,
  X,
} from "lucide-react";
import { PrivateRoute } from "@/components/auth/private-route";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import type { ApiResponse, FundRecord, PaginationMeta } from "@/types";

interface FundsPayload {
  funds: FundRecord[];
  totalFundingAmount: number;
}

const PRESET_AMOUNTS = [100, 250, 500, 1000, 2500];

function FundingPageContent() {
  const [page, setPage] = useState(1);
  const [funds, setFunds] = useState<FundRecord[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState("500");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadFunds() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<ApiResponse<FundsPayload>>(
          `/api/funds?page=${page}&limit=10`
        );
        if (active) {
          setFunds(res.data.funds);
          setTotalAmount(res.data.totalFundingAmount);
          if (res.meta) setMeta(res.meta);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load funding records."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadFunds();
    return () => {
      active = false;
    };
  }, [page]);

  async function handleGiveFund(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPayError(null);
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric < 10) {
      setPayError("Please enter an amount of at least 10 BDT.");
      return;
    }

    setPaying(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ gatewayUrl: string; transactionId: string }>
      >("/api/funds/create-payment", {
        method: "POST",
        body: JSON.stringify({ amount: numeric }),
      });

      if (res.data.gatewayUrl) {
        window.location.href = res.data.gatewayUrl;
      }
    } catch (err) {
      setPayError(
        err instanceof Error
          ? err.message
          : "Could not initialize SSLCommerz payment."
      );
      setPaying(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
            <div>
              <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] pr-3 text-xs font-medium text-[#009767]">
                <span className="flex size-8 items-center justify-center rounded-full bg-[#009767] text-white">
                  <Coins className="size-4" />
                </span>
                Community Support · SSLCommerz
              </span>
              <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800 md:text-4xl">
                Support BloodLink Operations
              </h1>
              <p className="mt-2 max-w-xl text-sm text-zinc-500">
                Every contribution helps fund emergency blood drives, donor
                coordination, and community outreach across Bangladesh.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] px-5 py-3 text-left sm:text-right">
                <p className="text-xs font-medium text-[#009767]">
                  Total Community Funds
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-zinc-800">
                  ৳ {totalAmount.toLocaleString()} BDT
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPayError(null);
                  setModalOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
              >
                <HeartHandshake className="size-4" />
                Give Fund
              </button>
            </div>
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
          ) : funds.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-zinc-500">
              No completed contributions recorded yet. Be the first to support!
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-zinc-200 bg-slate-50/70 text-xs font-medium uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-4 py-3.5">Contributor</th>
                      <th className="px-4 py-3.5">Transaction ID</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {funds.map((f) => (
                      <tr key={f._id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-zinc-800">
                            {f.userName}
                          </p>
                          <p className="text-xs text-zinc-400">{f.userEmail}</p>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-zinc-600">
                          {f.transactionId}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-semibold text-[#009767]">
                            ৳ {f.amount.toLocaleString()} {f.currency}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-zinc-600">
                          {new Date(f.fundingDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-zinc-600">
                <span>
                  Page <strong>{meta.page}</strong> of{" "}
                  <strong>{meta.totalPages}</strong> ({meta.total} contributions)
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
                    onClick={() =>
                      setPage((p) => Math.min(meta.totalPages, p + 1))
                    }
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
      </main>
      <Footer />

      {/* Give Fund Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleGiveFund}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-[family-name:var(--font-urbanist)] text-2xl font-medium text-zinc-800">
                  Contribute via SSLCommerz
                </h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Choose or enter an amount in BDT to proceed to secure payment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-slate-100"
              >
                <X className="size-5" />
              </button>
            </div>

            {payError && (
              <div className="rounded-lg border border-rose-200 bg-[#fff1f2] px-3.5 py-2.5 text-xs text-rose-700">
                {payError}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(String(preset))}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    Number(amount) === preset
                      ? "border-rose-600 bg-rose-600 text-white"
                      : "border-zinc-200 bg-white text-zinc-600 hover:bg-slate-50"
                  }`}
                >
                  ৳ {preset}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">
                Amount (BDT)
              </label>
              <input
                type="number"
                min={10}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={paying}
                className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {paying && <Loader2 className="size-4 animate-spin" />}
                Proceed to Pay
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function FundingPage() {
  return (
    <PrivateRoute>
      <FundingPageContent />
    </PrivateRoute>
  );
}
