"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Download,
  Droplet,
  ExternalLink,
  Hospital,
  Loader2,
  MapPin,
  Phone,
  Share2,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { apiFetch } from "@/lib/api";
import { downloadBanglaRequestCard } from "@/lib/viral-card";
import { useAuth } from "@/providers/auth-provider";
import type { ApiResponse, User } from "@/types";

interface EmergencyItem {
  _id: string;
  requestCode: string;
  requesterPhone: string;
  patientName: string;
  bloodGroup: string;
  bagsNeeded: number;
  bagsFilled: number;
  hospitalName: string;
  district: string;
  upazila: string;
  mapsUrl: string;
  requiredTime: string;
  slipImageUrl: string;
  verificationStatus: "PENDING_REVIEW" | "AUTO_VERIFIED" | "REJECTED";
  aiVerification: { note: string; confidence: number } | null;
  status: "OPEN" | "PARTIAL" | "FULFILLED" | "EXPIRED" | "CANCELLED";
  acceptedSlots: Array<{
    donorName: string;
    donorPhone: string;
    status: string;
  }>;
}

function EmergencyResponseInner() {
  const params = useParams<{ code: string }>();
  const code = params?.code;
  const { user, loginWithToken } = useAuth();

  const [item, setItem] = useState<EmergencyItem | null>(null);
  const [alertStats, setAlertStats] = useState<{
    totalAlerted: number;
    byChannel: Record<string, number>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [donorName, setDonorName] = useState(user?.name ?? "");
  const [donorPhone, setDonorPhone] = useState(user?.phone ?? "");
  const [guestOtpSent, setGuestOtpSent] = useState(false);
  const [guestPreviewOtp, setGuestPreviewOtp] = useState<string | null>(null);
  const [guestOtpCode, setGuestOtpCode] = useState("");
  const [guestOtpToken, setGuestOtpToken] = useState<string | null>(null);
  const [otpBusy, setOtpBusy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [unlockedContact, setUnlockedContact] = useState<{
    phone: string;
    hospitalName: string;
  } | null>(null);
  const [thankYouBadge, setThankYouBadge] = useState<{
    donorName: string;
    bloodGroup: string;
    hospitalName: string;
    date: string;
  } | null>(null);

  useEffect(() => {
    if (!code) return;
    let active = true;
    async function load() {
      try {
        const res = await apiFetch<
          ApiResponse<{
            request: EmergencyItem;
            alertStats: {
              totalAlerted: number;
              byChannel: Record<string, number>;
            };
          }>
        >(`/api/emergency/requests/${encodeURIComponent(code)}`, {
          auth: false,
        });
        if (active) {
          setItem(res.data.request);
          setAlertStats(res.data.alertStats);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Emergency request not found."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [code]);

  async function handleSendGuestOtp() {
    setError(null);
    setOtpBusy(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ phone: string; previewOtp?: string }>
      >("/api/emergency/send-otp", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ phone: donorPhone.trim() }),
      });
      setGuestOtpSent(true);
      setGuestPreviewOtp(res.data.previewOtp ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleVerifyGuestOtp() {
    setError(null);
    setOtpBusy(true);
    try {
      const res = await apiFetch<
        ApiResponse<{ otpToken: string; token?: string; user?: User }>
      >("/api/emergency/verify-otp", {
        method: "POST",
        auth: false,
        body: JSON.stringify({
          phone: donorPhone.trim(),
          code: guestOtpCode.trim(),
          intent: "donor",
        }),
      });
      setGuestOtpToken(res.data.otpToken);
      if (res.data.token && res.data.user) {
        await loginWithToken(res.data.token, res.data.user);
      }
      setNotice("Mobile verified! You can now lock this donation slot.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP code.");
    } finally {
      setOtpBusy(false);
    }
  }

  async function handleAccept(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!code) return;
    if (!user && !guestOtpToken) {
      setError("Please verify your mobile number with OTP before accepting.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<
        ApiResponse<{
          request: EmergencyItem;
          requesterContact?: { phone: string; hospitalName: string };
          token?: string;
          user?: User;
        }>
      >(`/api/emergency/requests/${encodeURIComponent(code)}/respond`, {
        method: "POST",
        body: JSON.stringify({
          action: "accept",
          donorName: (donorName || user?.name || "").trim(),
          donorPhone: (donorPhone || user?.phone || "").trim(),
          otpToken: guestOtpToken || undefined,
        }),
      });
      setItem(res.data.request);
      if (res.data.requesterContact) {
        setUnlockedContact(res.data.requesterContact);
      }
      if (res.data.token && res.data.user) {
        await loginWithToken(res.data.token, res.data.user);
      }
      setNotice(res.message || "Slot locked! Contact details unlocked.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not accept slot.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAction(action: "decline" | "complete" | "escalate") {
    if (!code) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<
        ApiResponse<{
          request?: EmergencyItem;
          thankYouBadge?: {
            donorName: string;
            bloodGroup: string;
            hospitalName: string;
            date: string;
          };
        }>
      >(`/api/emergency/requests/${encodeURIComponent(code)}/respond`, {
        method: "POST",
        body: JSON.stringify({
          action,
          tier: action === "escalate" ? 2 : undefined,
        }),
      });
      if (res.data.request) setItem(res.data.request);
      if (res.data.thankYouBadge) setThankYouBadge(res.data.thankYouBadge);
      setNotice(res.message || "Updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-3xl space-y-6">
          {loading ? (
            <div className="flex h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <Loader2 className="size-7 animate-spin text-rose-600" />
            </div>
          ) : error && !item ? (
            <div className="rounded-2xl border border-rose-200 bg-[#fff1f2] p-8 text-center text-sm text-rose-700">
              {error}
            </div>
          ) : item ? (
            <>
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

              {/* Request Summary Card */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-zinc-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs font-medium text-zinc-700">
                        {item.requestCode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          item.verificationStatus === "AUTO_VERIFIED"
                            ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.verificationStatus === "AUTO_VERIFIED"
                          ? "AI Verified Slip"
                          : "Pending Coordinator Review"}
                      </span>
                      <span className="rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-xs font-medium text-rose-700">
                        {item.bagsFilled} / {item.bagsNeeded} Bags Locked (
                        {item.status})
                      </span>
                    </div>
                    <h1 className="mt-3 font-[family-name:var(--font-urbanist)] text-3xl font-medium text-zinc-800">
                      {item.hospitalName}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
                      <MapPin className="size-4 text-rose-500" />
                      {item.upazila}, {item.district} • Required:{" "}
                      {item.requiredTime}
                    </p>
                  </div>

                  <div className="flex flex-col items-center rounded-xl border border-rose-200 bg-[#fff1f2] px-5 py-3">
                    <Droplet className="size-5 text-rose-600" />
                    <span className="mt-1 font-[family-name:var(--font-urbanist)] text-2xl font-semibold text-rose-700">
                      {item.bloodGroup}
                    </span>
                    <span className="text-[11px] text-rose-600">
                      {item.bagsNeeded} Bag(s)
                    </span>
                  </div>
                </div>

                {/* Action Toolbar: Download Bangla Viral Card + Escalate */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadBanglaRequestCard({
                          requestCode: item.requestCode,
                          bloodGroup: item.bloodGroup,
                          bagsNeeded: item.bagsNeeded,
                          hospitalName: item.hospitalName,
                          district: item.district,
                          upazila: item.upazila,
                          requiredTime: item.requiredTime,
                          patientName: item.patientName,
                        })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-rose-200 bg-[#fff1f2] px-3.5 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      <Download className="size-3.5" />
                      Download Bangla Facebook Card (PNG)
                    </button>

                    {item.mapsUrl && (
                      <a
                        href={item.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                      >
                        <ExternalLink className="size-3.5" />
                        Open Map
                      </a>
                    )}
                  </div>

                  {item.status !== "FULFILLED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAction("escalate")}
                      className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50"
                    >
                      <Zap className="size-3.5 text-amber-600" />
                      Escalate Alerts (Tier 2 SMS)
                    </button>
                  )}
                </div>

                {alertStats && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs text-zinc-600">
                    <span className="font-medium text-zinc-800">
                      Automated Alert Pipeline:
                    </span>{" "}
                    {alertStats.totalAlerted} eligible donors alerted so far.{" "}
                    {item.aiVerification?.note && (
                      <span className="block mt-1 text-zinc-500">
                        AI Check: {item.aiVerification.note}
                      </span>
                    )}
                  </div>
                )}

                {item.slipImageUrl && (
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                      <ShieldCheck className="size-4 text-[#009767]" />
                      Attached Hospital Requisition Slip (auto-purged after 7 days)
                    </p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.slipImageUrl}
                      alt="Hospital slip"
                      className="mt-3 max-h-64 rounded-lg border border-zinc-200 object-contain"
                    />
                  </div>
                )}

                {/* Unlocked Contact after Atomic Slot Lock */}
                {unlockedContact && (
                  <div className="rounded-xl border border-[#a4f4cf] bg-[#ecfdf5] p-5 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#009767]">
                      Contact Exchanged — Slot Locked For You
                    </p>
                    <p className="flex items-center gap-2 text-base font-semibold text-zinc-800">
                      <Phone className="size-4 text-[#009767]" />
                      <a
                        href={`tel:${unlockedContact.phone}`}
                        className="hover:underline"
                      >
                        {unlockedContact.phone}
                      </a>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-zinc-600">
                      <Hospital className="size-3.5" />
                      {unlockedContact.hospitalName}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAction("complete")}
                      className="mt-2 inline-flex items-center gap-2 rounded-md bg-[#009767] px-4 py-2 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="size-4" />
                      Mark Donation Completed (120-Day Safe Lock)
                    </button>
                  </div>
                )}

                {/* Digital Thank You Card */}
                {thankYouBadge && (
                  <div className="rounded-2xl border border-[#a4f4cf] bg-gradient-to-br from-[#ecfdf5] to-white p-6 text-center space-y-2">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#009767] text-white">
                      <Award className="size-6" />
                    </div>
                    <h3 className="font-[family-name:var(--font-urbanist)] text-2xl font-medium text-zinc-800">
                      Thank You, {thankYouBadge.donorName}!
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Verified <strong>{thankYouBadge.bloodGroup}</strong> blood
                      hero at {thankYouBadge.hospitalName} ({thankYouBadge.date}).
                    </p>
                    <p className="text-xs text-[#009767]">
                      Your donor profile is now protected with a 120-day healthy
                      cooldown.
                    </p>
                  </div>
                )}

                {/* Consent-First Donor Accept Form */}
                {item.status !== "FULFILLED" && !unlockedContact && (
                  <form
                    onSubmit={handleAccept}
                    className="rounded-xl border border-rose-200 bg-[#fff1f2]/50 p-5 space-y-4"
                  >
                    <div>
                      <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
                        Can You Donate? (Consent-First Slot Lock)
                      </h2>
                      <p className="mt-1 text-xs text-zinc-600">
                        Requester phone ({item.requesterPhone}) is masked until
                        you lock a slot. Accepting notifies other donors
                        automatically to prevent wasted trips.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={donorName || user?.name || ""}
                        onChange={(e) => setDonorName(e.target.value)}
                        placeholder="Your Full Name"
                        className="rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                      />
                      <div className="flex gap-2">
                        <input
                          type="tel"
                          required
                          disabled={Boolean(guestOtpToken)}
                          value={donorPhone || user?.phone || ""}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="Your Mobile (017XXXXXXXX)"
                          className="flex-1 rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-100"
                        />
                        {!user && !guestOtpToken && (
                          <button
                            type="button"
                            disabled={otpBusy || !donorPhone.trim()}
                            onClick={() => void handleSendGuestOtp()}
                            className="shrink-0 rounded-md border border-zinc-300 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            {guestOtpSent ? "Resend" : "Send OTP"}
                          </button>
                        )}
                      </div>
                    </div>

                    {!user && guestOtpSent && !guestOtpToken && (
                      <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                        {guestPreviewOtp && (
                          <p className="text-xs font-medium text-[#009767]">
                            Sandbox OTP Code:{" "}
                            <strong className="font-mono">
                              {guestPreviewOtp}
                            </strong>
                          </p>
                        )}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={guestOtpCode}
                            onChange={(e) => setGuestOtpCode(e.target.value)}
                            placeholder="Enter 6-digit OTP to verify"
                            className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-xs text-zinc-800 outline-none focus:border-rose-500"
                          />
                          <button
                            type="button"
                            disabled={otpBusy || guestOtpCode.length < 6}
                            onClick={() => void handleVerifyGuestOtp()}
                            className="rounded-md bg-zinc-800 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-900 disabled:opacity-50"
                          >
                            Verify OTP
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={busy || (!user && !guestOtpToken)}
                        className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
                      >
                        {busy && <Loader2 className="size-4 animate-spin" />}
                        Accept / আমি যেতে পারব
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleAction("decline")}
                        className="rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-slate-50"
                      >
                        Unavailable / এখন সম্ভব নয়
                      </button>
                    </div>
                  </form>
                )}

                <p className="border-t border-zinc-100 pt-4 text-xs text-zinc-500">
                  <Share2 className="mr-1 inline size-3.5 text-rose-500" />
                  সতর্কতা: BloodLink শুধুমাত্র রক্তদাতা ও রোগীর মধ্যে যোগাযোগ স্থাপন করে।
                  রক্তের স্ক্রিনিং ও ক্রস-ম্যাচিং সম্পূর্ণভাবে হাসপাতাল ও ব্লাড ব্যাংকের দায়িত্ব।{" "}
                  <Link
                    href="/transparency"
                    className="font-medium text-rose-600 hover:underline"
                  >
                    Transparency Report
                  </Link>
                </p>
              </div>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function EmergencyResponsePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <Loader2 className="size-7 animate-spin text-rose-600" />
        </div>
      }
    >
      <EmergencyResponseInner />
    </Suspense>
  );
}
