"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Coins, Droplet, Loader2, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

interface ChartPoint {
  label: string;
  requests: number;
}

interface DashboardStatsData {
  totalDonors: number;
  totalFunding: number;
  totalBloodDonationRequests: number;
  charts: {
    daily: ChartPoint[];
    weekly: ChartPoint[];
    monthly: ChartPoint[];
  };
}

type ChartRange = "daily" | "weekly" | "monthly";

export function AdminStatsView() {
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [range, setRange] = useState<ChartRange>("daily");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      try {
        const res =
          await apiFetch<ApiResponse<DashboardStatsData>>("/api/stats/dashboard");
        if (active) setStats(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard statistics."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <Loader2 className="size-7 animate-spin text-rose-600" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
        {error || "Unable to load statistics."}
      </div>
    );
  }

  const chartData = stats.charts[range];

  return (
    <div className="space-y-6">
      {/* 3 Featured Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <Users className="size-5" />
            </span>
            <span className="rounded-full border border-zinc-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-zinc-600">
              Donors
            </span>
          </div>
          <p className="mt-5 font-[family-name:var(--font-urbanist)] text-3xl font-semibold text-zinc-800">
            {stats.totalDonors.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-zinc-500">Total Registered Donors</p>
        </div>

        <div className="rounded-2xl border border-[#a4f4cf] bg-[#ecfdf5]/40 p-6">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#009767] text-white">
              <Coins className="size-5" />
            </span>
            <span className="rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#009767]">
              Verified
            </span>
          </div>
          <p className="mt-5 font-[family-name:var(--font-urbanist)] text-3xl font-semibold text-zinc-800">
            ৳ {stats.totalFunding.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-zinc-600">Total Community Funding</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <span className="flex size-10 items-center justify-center rounded-full bg-[#fff1f2] text-rose-600">
              <Droplet className="size-5" />
            </span>
            <span className="rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-xs font-medium text-rose-700">
              Requests
            </span>
          </div>
          <p className="mt-5 font-[family-name:var(--font-urbanist)] text-3xl font-semibold text-zinc-800">
            {stats.totalBloodDonationRequests.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Total Blood Donation Requests
          </p>
        </div>
      </div>

      {/* Daily / Weekly / Monthly Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
              Blood Donation Requests Trend
            </h2>
            <p className="text-xs text-zinc-500">
              Switch between daily, weekly, and monthly aggregation views.
            </p>
          </div>
          <div className="inline-flex rounded-lg border border-zinc-200 bg-slate-50 p-1">
            {(["daily", "weekly", "monthly"] as ChartRange[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRange(item)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  range === item
                    ? "bg-rose-600 text-white"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 h-72 w-full">
          {chartData.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-zinc-200 text-sm text-zinc-400">
              No request data recorded for this period yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#71717b" }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "#71717b" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="requests"
                  name="Donation Requests"
                  fill="#e11d48"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
