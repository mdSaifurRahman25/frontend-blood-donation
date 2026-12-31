"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  PlusCircle,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse } from "@/types";

interface MyPartnerGroup {
  _id: string;
  name: string;
  slug: string;
  description: string;
  district: string;
  upazila: string;
  adminEmail: string;
  adminPhone: string;
  isVerified: boolean;
  donorCount: number;
}

function parseSimpleCsv(text: string): Array<Record<string, string>> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      const val = values[idx] ?? "";
      if (h.includes("name")) row.name = val;
      else if (h.includes("phone") || h.includes("mobile")) row.phone = val;
      else if (h.includes("email")) row.email = val;
      else if (h.includes("blood")) row.bloodGroup = val;
      else if (h.includes("district")) row.district = val;
      else if (h.includes("upazila") || h.includes("thana")) row.upazila = val;
      else if (h.includes("last")) row.lastDonatedAt = val;
    });
    return row;
  });
}

export default function DashboardPartnerGroupsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [groups, setGroups] = useState<MyPartnerGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create form state
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  // CSV importer state
  const [importingSlug, setImportingSlug] = useState<string | null>(null);

  async function loadGroups() {
    setLoading(true);
    try {
      const res = await apiFetch<ApiResponse<MyPartnerGroup[]>>(
        "/api/partner-groups/mine"
      );
      setGroups(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load partner groups."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await apiFetch<ApiResponse<MyPartnerGroup[]>>(
          "/api/partner-groups/mine"
        );
        if (active) setGroups(res.data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load partner groups."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const upazilas = district ? getUpazilasByDistrict(district) : [];

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<ApiResponse<MyPartnerGroup>>(
        "/api/partner-groups",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            district,
            upazila,
            adminPhone: adminPhone.trim(),
            description: description.trim(),
          }),
        }
      );
      setNotice(res.message || "Partner group created!");
      setName("");
      setDistrict("");
      setUpazila("");
      setAdminPhone("");
      setDescription("");
      await loadGroups();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create partner group."
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleCsvUpload(
    slug: string,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingSlug(slug);
    setError(null);
    setNotice(null);

    try {
      const text = await file.text();
      const donors = parseSimpleCsv(text);
      if (donors.length === 0) {
        throw new Error(
          "CSV appears empty. Include header row: name,phone,bloodGroup,district,upazila,lastDonatedAt"
        );
      }

      const res = await apiFetch<
        ApiResponse<{ imported: number; skipped: number; failed: number }>
      >(`/api/partner-groups/${encodeURIComponent(slug)}/import-donors`, {
        method: "POST",
        body: JSON.stringify({ donors }),
      });
      setNotice(res.message || "CSV import complete!");
      await loadGroups();
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV import failed.");
    } finally {
      setImportingSlug(null);
      e.target.value = "";
    }
  }

  async function toggleVerify(groupId: string, nextVerified: boolean) {
    setError(null);
    try {
      await apiFetch(`/api/partner-groups/${groupId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: nextVerified }),
      });
      setGroups((prev) =>
        prev.map((g) =>
          g._id === groupId ? { ...g, isVerified: nextVerified } : g
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update verification."
      );
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
          Partner Blood Clubs (B2B2C Portal)
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Create a co-branded public page for your college club or Facebook
          blood group and bulk-import donors via CSV.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] px-4 py-3 text-sm text-[#009767]">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Create New Partner Group */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
      >
        <h2 className="flex items-center gap-2 font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
          <Building2 className="size-5 text-rose-600" />
          Register a New Club / Organization
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-600">
              Club / Group Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Comilla Youth Blood Bank"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600">
              Coordinator Mobile (BD)
            </label>
            <input
              type="tel"
              required
              value={adminPhone}
              onChange={(e) => setAdminPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600">
              District
            </label>
            <select
              required
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
              }}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500"
            >
              <option value="">Select District</option>
              {DISTRICT_NAMES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600">
              Upazila
            </label>
            <select
              required
              disabled={!district}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
            >
              <option value="">Select Upazila</option>
              {upazilas.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-600">
            Short Description (Optional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Serving emergency hospital blood needs across our community..."
            className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
        >
          {creating ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <PlusCircle className="size-4" />
          )}
          Create Partner Portal
        </button>
      </form>

      {/* Managed Groups & CSV Importer */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
            {isAdmin ? "All Partner Groups" : "Your Partner Groups"}
          </h2>
          <p className="text-xs text-zinc-500">
            CSV columns: <code>name,phone,bloodGroup,district,upazila,lastDonatedAt</code>
          </p>
        </div>

        {loading ? (
          <div className="flex h-36 items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <Loader2 className="size-6 animate-spin text-rose-600" />
          </div>
        ) : groups.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-zinc-500">
            No partner groups created yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {groups.map((g) => (
              <div
                key={g._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-medium text-zinc-800">{g.name}</h3>
                    <p className="text-xs text-zinc-500">
                      {g.upazila}, {g.district} · {g.donorCount} Donors
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      g.isVerified
                        ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {g.isVerified ? "Verified" : "Pending Review"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
                  <Link
                    href={`/g/${g.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                  >
                    <ExternalLink className="size-3.5" />
                    /g/{g.slug}
                  </Link>

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-rose-200 bg-[#fff1f2] px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100">
                    {importingSlug === g.slug ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    Import CSV Donors
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(e) => void handleCsvUpload(g.slug, e)}
                      className="hidden"
                    />
                  </label>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void toggleVerify(g._id, !g.isVerified)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#a4f4cf] bg-[#ecfdf5] px-3 py-1.5 text-xs font-medium text-[#009767] hover:bg-emerald-100"
                    >
                      <ShieldCheck className="size-3.5" />
                      {g.isVerified ? "Revoke" : "Approve"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
