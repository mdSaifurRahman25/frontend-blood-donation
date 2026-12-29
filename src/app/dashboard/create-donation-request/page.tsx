"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, Loader2, PlusCircle } from "lucide-react";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import {
  BLOOD_GROUPS,
  type ApiResponse,
  type BloodGroup,
  type DonationRequest,
} from "@/types";

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [recipientName, setRecipientName] = useState("");
  const [recipientDistrict, setRecipientDistrict] = useState("");
  const [recipientUpazila, setRecipientUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!user) return null;

  const isBlocked = user.status !== "active";
  const upazilas = recipientDistrict
    ? getUpazilasByDistrict(recipientDistrict)
    : [];

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBlocked) return;

    setError(null);
    setSuccess(null);
    setSubmitting(true);

    try {
      await apiFetch<ApiResponse<DonationRequest>>("/api/donation-requests", {
        method: "POST",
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
      });
      setSuccess("Donation request created successfully! Redirecting...");
      setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 900);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create donation request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
          Create Donation Request
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Submit a blood request with accurate hospital and schedule details.
        </p>
      </div>

      {isBlocked && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-[#fff1f2] p-4 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-medium">Your account is currently blocked</p>
            <p className="mt-0.5 text-rose-600/90">
              Blocked users cannot create new blood donation requests. Please
              contact an administrator to restore your active status.
            </p>
          </div>
        </div>
      )}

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
              Requester Name
            </label>
            <input
              type="text"
              readOnly
              disabled
              value={user.name}
              className="mt-1.5 w-full rounded-md border border-zinc-200 bg-slate-100 px-3.5 py-2.5 text-sm text-zinc-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Requester Email
            </label>
            <input
              type="email"
              readOnly
              disabled
              value={user.email}
              className="mt-1.5 w-full rounded-md border border-zinc-200 bg-slate-100 px-3.5 py-2.5 text-sm text-zinc-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Recipient Name
            </label>
            <input
              type="text"
              required
              disabled={isBlocked}
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Patient's full name"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Blood Group Needed
            </label>
            <select
              required
              disabled={isBlocked}
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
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
              disabled={isBlocked}
              value={recipientDistrict}
              onChange={(e) => {
                setRecipientDistrict(e.target.value);
                setRecipientUpazila("");
              }}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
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
              disabled={isBlocked || !recipientDistrict}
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
              disabled={isBlocked}
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g. Dhaka Medical College Hospital"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Full Address Line
            </label>
            <input
              type="text"
              required
              disabled={isBlocked}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="Ward / Road / Area details"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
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
              disabled={isBlocked}
              value={donationDate}
              onChange={(e) => setDonationDate(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Donation Time
            </label>
            <input
              type="time"
              required
              disabled={isBlocked}
              value={donationTime}
              onChange={(e) => setDonationTime(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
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
            disabled={isBlocked}
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            placeholder="Explain why blood is needed, contact instructions, or urgency..."
            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isBlocked || submitting}
            className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <PlusCircle className="size-4" />
                Submit Blood Request
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
