"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplet,
  HeartHandshake,
  MapPin,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ApiResponse } from "@/types";

interface LatestPendingItem {
  _id: string;
  recipientName: string;
  hospitalName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
}

interface PublicStatsData {
  totalActiveDonors: number;
  totalRequests: number;
  pendingRequests: number;
  completedDonations: number;
  latestPendingRequest: LatestPendingItem | null;
}

let cachedPromise: Promise<PublicStatsData | null> | null = null;

function fetchPublicStatsOnce(): Promise<PublicStatsData | null> {
  if (!cachedPromise) {
    cachedPromise = apiFetch<ApiResponse<PublicStatsData>>(
      "/api/stats/public",
      { auth: false }
    )
      .then((res) => res.data)
      .catch(() => null);
  }
  return cachedPromise;
}

export function LiveHeroPreview() {
  const [stats, setStats] = useState<PublicStatsData | null>(null);

  useEffect(() => {
    let active = true;
    void fetchPublicStatsOnce().then((data) => {
      if (active && data) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const latest = stats?.latestPendingRequest ?? null;

  return (
    <div className="mt-12 w-full max-w-3xl rounded-xl border border-rose-200/80 bg-white p-5 text-left md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#fff1f2] text-sm font-semibold text-rose-600">
            {latest ? latest.bloodGroup : <Droplet className="size-4" />}
          </span>
          <div>
            <p className="text-sm font-medium text-zinc-800">
              {latest
                ? `${latest.hospitalName} — ${latest.recipientName}`
                : "Urgent Blood Requests Across Bangladesh"}
            </p>
            <p className="text-xs text-zinc-500">
              {latest
                ? `${latest.recipientUpazila}, ${latest.recipientDistrict} • ${latest.donationDate} at ${latest.donationTime}`
                : "Browse verified pending requests and step forward to donate"}
            </p>
          </div>
        </div>

        {latest ? (
          <Link
            href={`/donation-requests/${latest._id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-3 py-1 text-xs font-medium text-[#009767] transition-colors hover:bg-emerald-100"
          >
            <CheckCircle2 className="size-3.5" />
            Respond Now
            <ArrowRight className="size-3" />
          </Link>
        ) : (
          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-[#fff1f2] px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            View Requests
            <ArrowRight className="size-3" />
          </Link>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-xs text-zinc-500">Blood Groups</p>
          <p className="mt-1 text-sm font-medium text-rose-600">
            All 8 Groups (A, B, AB, O)
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-xs text-zinc-500">Active Donors</p>
          <p className="mt-1 text-sm font-medium text-[#009767]">
            {stats
              ? `${stats.totalActiveDonors.toLocaleString()} Verified Donors`
              : "Verified Nationwide Pool"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3">
          <p className="text-xs text-zinc-500">Coverage</p>
          <p className="mt-1 text-sm font-medium text-zinc-800">
            64 Districts & Upazilas
          </p>
        </div>
      </div>
    </div>
  );
}

export function LiveImpactStats() {
  const [stats, setStats] = useState<PublicStatsData | null>(null);

  useEffect(() => {
    let active = true;
    void fetchPublicStatsOnce().then((data) => {
      if (active && data) setStats(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      icon: Users,
      value: stats ? stats.totalActiveDonors.toLocaleString() : "—",
      label: "Registered Active Donors",
      accent: "text-rose-600",
      tag: "Live Count",
      tagStyle: "bg-[#fff1f2] text-rose-600 border-rose-200",
    },
    {
      icon: CheckCircle2,
      value: stats ? stats.totalRequests.toLocaleString() : "—",
      label: "Total Blood Requests",
      accent: "text-[#009767]",
      tag: stats ? `${stats.pendingRequests} Pending` : "Live Data",
      tagStyle: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    },
    {
      icon: MapPin,
      value: "64",
      label: "Districts Covered",
      accent: "text-zinc-700",
      tag: "Nationwide",
      tagStyle: "bg-slate-50 text-zinc-600 border-slate-200",
    },
    {
      icon: HeartHandshake,
      value: "100%",
      label: "Voluntary & Free",
      accent: "text-[#009767]",
      tag: "Non-Commercial",
      tagStyle: "bg-[#ecfdf5] text-[#009767] border-[#a4f4cf]",
    },
  ];

  return (
    <div className="grid w-full grid-cols-1 gap-3.5 text-left sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="rounded-lg border border-slate-200 pt-8 pr-5 pb-5 pl-5 transition-all hover:-translate-y-0.5 hover:border-slate-300/75"
          >
            <div className="flex items-center justify-between">
              <Icon className={`size-5 ${stat.accent}`} />
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${stat.tagStyle}`}
              >
                {stat.tag}
              </span>
            </div>
            <h4 className="mt-5 text-2xl font-medium text-zinc-700">
              {stat.value}
            </h4>
            <p className="mt-1 text-sm text-zinc-600">{stat.label}</p>
          </div>
        );
      })}
    </div>
  );
}
