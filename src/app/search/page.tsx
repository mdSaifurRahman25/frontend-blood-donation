"use client";

import { useState, type FormEvent } from "react";
import { Download, Droplet, Loader2, MapPin, Search } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { exportDonorsToPdf } from "@/lib/pdf-export";
import { BLOOD_GROUPS, type ApiResponse, type BloodGroup, type User } from "@/types";

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [donors, setDonors] = useState<User[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upazilas = district ? getUpazilasByDistrict(district) : [];

  async function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);

      const res = await apiFetch<ApiResponse<User[]>>(
        `/api/users/search?${params.toString()}`,
        { auth: false }
      );
      setDonors(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to search donors."
      );
      setDonors([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <Search className="size-4" />
              </span>
              Find Verified Donors
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-4xl font-medium tracking-tight text-zinc-800 md:text-5xl">
              Search Blood Donors
            </h1>
            <p className="mt-3 text-sm text-zinc-500 md:text-base">
              Select a blood group and location to find active donors across
              Bangladesh.
            </p>
          </div>

          <form
            onSubmit={handleSearch}
            className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 md:p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Blood Group
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) =>
                    setBloodGroup(e.target.value as BloodGroup | "")
                  }
                  className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                >
                  <option value="">Any Blood Group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500">
                  District
                </label>
                <select
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setUpazila("");
                  }}
                  className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                >
                  <option value="">Any District</option>
                  {DISTRICT_NAMES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500">
                  Upazila
                </label>
                <select
                  disabled={!district}
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-400"
                >
                  <option value="">Any Upazila</option>
                  {upazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Search className="size-4" />
                  )}
                  Search
                </button>
              </div>
            </div>
          </form>

          {error && (
            <div className="mx-auto max-w-4xl rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* Results area: strictly empty initially until user clicks Search */}
          {hasSearched && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-zinc-600">
                  Found <strong>{donors.length}</strong> active{" "}
                  {donors.length === 1 ? "donor" : "donors"}
                </p>
                {donors.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      exportDonorsToPdf(donors, {
                        bloodGroup: bloodGroup || undefined,
                        district: district || undefined,
                        upazila: upazila || undefined,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                  >
                    <Download className="size-3.5" />
                    Download PDF
                  </button>
                )}
              </div>

              {loading ? (
                <div className="flex h-40 items-center justify-center">
                  <Loader2 className="size-7 animate-spin text-rose-600" />
                </div>
              ) : donors.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-zinc-500">
                  No active donors matched your search criteria. Try broadening
                  your location filter.
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {donors.map((donor) => (
                    <div
                      key={donor._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-rose-200"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-rose-50 text-sm font-semibold text-rose-700">
                          {donor.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={donor.avatar}
                              alt={donor.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            donor.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="truncate font-medium text-zinc-800">
                            {donor.name}
                          </h2>
                          <p className="truncate text-xs text-zinc-500">
                            {donor.email}
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-1 text-xs font-semibold text-rose-700">
                          <Droplet className="size-3" />
                          {donor.bloodGroup}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5 text-rose-500" />
                          {donor.upazila}, {donor.district}
                        </span>
                        <span className="rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2 py-0.5 text-[11px] font-medium text-[#009767]">
                          Active Donor
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
