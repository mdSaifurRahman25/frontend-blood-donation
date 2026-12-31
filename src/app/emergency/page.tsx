"use client";

import { Suspense, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Phone,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { useAuth } from "@/providers/auth-provider";
import {
  BLOOD_GROUPS,
  type ApiResponse,
  type BloodGroup,
  type User,
} from "@/types";

function EmergencyFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loginWithToken } = useAuth();
  const partnerSlug = searchParams.get("group") || "";

  // Step 1 & 2: Guest Mobile OTP (auto-skipped if logged-in user already has a phone)
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [otpSent, setOtpSent] = useState(false);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [autoAccountNotice, setAutoAccountNotice] = useState<string | null>(
    null
  );
  const [otpBusy, setOtpBusy] = useState(false);

  const isPhoneReady = Boolean(otpToken || user?.phone);

  // Step 3: Emergency Blood Details
  const [patientName, setPatientName] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [bagsNeeded, setBagsNeeded] = useState(1);
  const [hospitalName, setHospitalName] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [requiredTime, setRequiredTime] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upazilas = district ? getUpazilasByDistrict(district) : [];

  async function handleSendOtp() {
    setError(null);
    setOtpBusy(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ phone: string; previewOtp?: string }>
      >("/api/emergency/send-otp", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ phone: phone.trim() }),
      });
      setOtpSent(true);
      setPreviewOtp(res.data.previewOtp ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyOtp() {
    setError(null);
    setOtpBusy(true);
    try {
      const res = await apiFetch<
        ApiResponse<{
          otpToken: string;
          token?: string;
          user?: User;
          isNewAccount?: boolean;
        }>
      >("/api/emergency/verify-otp", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ phone: phone.trim(), code: otpCode.trim() }),
      });
      setOtpToken(res.data.otpToken);
      if (res.data.token && res.data.user) {
        await loginWithToken(res.data.token, res.data.user);
        setAutoAccountNotice(
          res.data.isNewAccount
            ? "Mobile verified & your BloodLink account was automatically created!"
            : "Mobile verified & signed in to your BloodLink account!"
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP code.");
    } finally {
      setOtpBusy(false);
    }
  }

  function handleSlipChange(e: ChangeEvent<HTMLInputElement>) {
    setSlipFile(e.target.files?.[0] ?? null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isPhoneReady) {
      setError("Please verify your mobile number with OTP first.");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      let slipImageUrl = "";
      if (slipFile) {
        slipImageUrl = await uploadImageToImgBB(slipFile);
      }

      const res = await apiFetch<
        ApiResponse<{ request: { requestCode: string } }>
      >("/api/emergency/requests", {
        method: "POST",
        body: JSON.stringify({
          otpToken: otpToken || undefined,
          patientName: patientName.trim(),
          bloodGroup,
          bagsNeeded,
          hospitalName: hospitalName.trim(),
          district,
          upazila,
          mapsUrl: mapsUrl.trim(),
          requiredTime: requiredTime.trim(),
          slipImageUrl,
          partnerSlug,
        }),
      });

      router.push(`/r/${res.data.request.requestCode}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit emergency blood request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Step 1: Mobile OTP Verification */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
            <Phone className="size-5 text-rose-600" />
            Step 1: Mobile Number Verification (No Account Needed)
          </h2>
          {isPhoneReady && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#a4f4cf] bg-[#ecfdf5] px-2.5 py-0.5 text-xs font-medium text-[#009767]">
              <CheckCircle2 className="size-3.5" />
              Verified
            </span>
          )}
        </div>

        {autoAccountNotice && (
          <div className="rounded-lg border border-[#a4f4cf] bg-[#ecfdf5] px-3.5 py-2 text-xs font-medium text-[#009767]">
            {autoAccountNotice}
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="tel"
            disabled={isPhoneReady}
            value={isPhoneReady ? (user?.phone || phone) : phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            className="flex-1 rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-100"
          />
          {!isPhoneReady && (
            <button
              type="button"
              disabled={otpBusy || !phone.trim()}
              onClick={() => void handleSendOtp()}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-50"
            >
              {otpBusy && <Loader2 className="size-4 animate-spin" />}
              {otpSent ? "Resend OTP" : "Send OTP"}
            </button>
          )}
        </div>

        {otpSent && !isPhoneReady && (
          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            {previewOtp && (
              <p className="text-xs font-medium text-[#009767]">
                Sandbox OTP Preview Code:{" "}
                <strong className="font-mono text-sm">{previewOtp}</strong>
              </p>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="Enter 6-digit OTP"
                className="flex-1 rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-800 outline-none focus:border-rose-500"
              />
              <button
                type="button"
                disabled={otpBusy || otpCode.length < 6}
                onClick={() => void handleVerifyOtp()}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-zinc-800 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-900 disabled:opacity-50"
              >
                Verify OTP
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Emergency Blood Request Form + AI Slip Upload */}
      <form
        onSubmit={handleSubmit}
        className={`rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-5 transition-opacity ${
          isPhoneReady ? "opacity-100" : "pointer-events-none opacity-55"
        }`}
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-[#009767]" />
          <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
            Step 2: Patient, Hospital & AI Slip Verification
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Blood Group Needed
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
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Bags Needed
            </label>
            <input
              type="number"
              min={1}
              max={10}
              required
              value={bagsNeeded}
              onChange={(e) => setBagsNeeded(Number(e.target.value) || 1)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Patient Name (Optional)
            </label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Patient name"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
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
              placeholder="e.g. Dhaka Medical College Hospital"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Required Time
            </label>
            <input
              type="text"
              required
              value={requiredTime}
              onChange={(e) => setRequiredTime(e.target.value)}
              placeholder="e.g. Today 6:00 PM / Urgent"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              District
            </label>
            <select
              required
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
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
              Upazila / Area
            </label>
            <select
              required
              disabled={!district}
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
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

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Google Maps Link (Optional)
          </label>
          <input
            type="url"
            value={mapsUrl}
            onChange={(e) => setMapsUrl(e.target.value)}
            placeholder="https://maps.google.com/..."
            className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700">
            Hospital Requisition Slip / Prescription (AI Verified, auto-purged in 7 days)
          </label>
          <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-xs font-medium text-zinc-700 hover:bg-slate-50">
            <Upload className="size-4 text-rose-600" />
            <span>
              {slipFile ? slipFile.name : "Upload Hospital Slip Photo (Optional)"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleSlipChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={submitting || !isPhoneReady}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-6 py-3 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Verifying Slip & Alerting Donors...
            </>
          ) : (
            <>
              Broadcast Emergency Request
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default function EmergencyRequestPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-2xl space-y-8">
          <div className="text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <AlertCircle className="size-4" />
              </span>
              Automated Emergency Matchmaking
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800 md:text-4xl">
              Emergency Blood Request (Guest OTP)
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              No account required. Verify your phone, upload the hospital slip,
              and alert eligible donors automatically.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex h-48 items-center justify-center">
                <Loader2 className="size-6 animate-spin text-rose-600" />
              </div>
            }
          >
            <EmergencyFormInner />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
