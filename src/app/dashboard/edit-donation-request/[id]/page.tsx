"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Save } from "lucide-react";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import {
  BLOOD_GROUPS,
  type ApiResponse,
  type BloodGroup,
  type DonationRequest,
} from "@/types";

export default function EditDonationRequestPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params?.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    async function loadItem() {
      try {
        const res = await apiFetch<ApiResponse<DonationRequest>>(
          `/api/donation-requests/${id}`
        );
        if (!active) return;
        const d = res.data;
        setRecipientName(d.recipientName);
        setRecipientDistrict(d.recipientDistrict);
        setRecipientUpazila(d.recipientUpazila);
        setHospitalName(d.hospitalName);
        setFullAddress(d.fullAddress);
        setBloodGroup(d.bloodGroup);
        setDonationDate(d.donationDate);
        setDonationTime(d.donationTime);
        setRequestMessage(d.requestMessage);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load donation request."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadItem();
    return () => {
      active = false;
    };
  }, [id]);

  const upazilas = recipientDistrict
    ? getUpazilasByDistrict(recipientDistrict)
    : [];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await apiFetch<ApiResponse<DonationRequest>>(
        `/api/donation-requests/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            recipientName: recipientName.trim(),
            recipientDistrict,
            recipientUpazila,
            hospitalName: hospitalName.trim(),
            fullAddress: fullAddress.trim(),
            bloodGroup,
            donationDate,
            donationTime,
            requestMessage: requestMessage.trim(),
          }),
        }
      );
      setSuccess("Donation request updated successfully!");
      setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update request."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-60 items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <Loader2 className="size-6 animate-spin text-rose-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/my-donation-requests"
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-800"
          >
            <ArrowLeft className="size-3.5" />
            Back to My Requests
          </Link>
          <h1 className="mt-2 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
            Edit Donation Request
          </h1>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] px-4 py-3 text-sm text-[#009767]">
          <CheckCircle2 className="size-4" />
          <span>{success}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Recipient Name
            </label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Blood Group
            </label>
            <select
              required
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            >
              {BLOOD_GROUPS.map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Recipient District
            </label>
            <select
              required
              value={recipientDistrict}
              onChange={(e) => {
                setRecipientDistrict(e.target.value);
                setRecipientUpazila("");
              }}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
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
            <label className="block text-sm font-medium text-zinc-700">
              Recipient Upazila
            </label>
            <select
              required
              disabled={!recipientDistrict}
              value={recipientUpazila}
              onChange={(e) => setRecipientUpazila(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Hospital Name
            </label>
            <input
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Full Address Line
            </label>
            <input
              type="text"
              required
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Donation Date
            </label>
            <input
              type="date"
              required
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Donation Time
            </label>
            <input
              type="time"
              required
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Request Message
          </label>
          <textarea
            required
            rows={4}
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="size-4" />
                Update Donation Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
