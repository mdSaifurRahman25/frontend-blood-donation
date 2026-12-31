"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Droplet,
  Loader2,
  Pencil,
  Save,
  Upload,
  X,
} from "lucide-react";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { apiFetch } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import {
  getClubRoleLabel,
  getPlatformRoleLabel,
  type MyClubMembershipItem,
} from "@/lib/roles";
import { useAuth } from "@/providers/auth-provider";
import { BLOOD_GROUPS, type ApiResponse, type BloodGroup, type User } from "@/types";

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(
    user?.bloodGroup ?? "O+"
  );
  const [district, setDistrict] = useState(user?.district ?? "");
  const [upazila, setUpazila] = useState(user?.upazila ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [lastDonatedAt, setLastDonatedAt] = useState(
    user?.lastDonatedAt ? user.lastDonatedAt.slice(0, 10) : ""
  );
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable ?? true);
  const [telegramChatId, setTelegramChatId] = useState(
    user?.telegramChatId ?? ""
  );
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar ?? "");
  const [saving, setSaving] = useState(false);
  const [memberships, setMemberships] = useState<MyClubMembershipItem[]>([]);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function loadMemberships() {
      try {
        const res = await apiFetch<ApiResponse<MyClubMembershipItem[]>>(
          "/api/partner-groups/my-memberships"
        );
        if (active) setMemberships(res.data);
      } catch {
        // Non-fatal: club memberships are optional
      }
    }
    void loadMemberships();
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return null;

  const upazilas = district ? getUpazilasByDistrict(district) : [];

  function startEditing() {
    if (!user) return;
    setName(user.name);
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setPhone(user.phone ?? "");
    setLastDonatedAt(user.lastDonatedAt ? user.lastDonatedAt.slice(0, 10) : "");
    setIsAvailable(user.isAvailable ?? true);
    setTelegramChatId(user.telegramChatId ?? "");
    setAvatarUrl(user.avatar);
    setAvatarPreview(user.avatar);
    setAvatarFile(null);
    setFeedback(null);
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setAvatarFile(null);
    setFeedback(null);
  }

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setAvatarFile(file);
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      let nextAvatar = avatarUrl;
      if (avatarFile) {
        nextAvatar = await uploadImageToImgBB(avatarFile);
      }

      const res = await apiFetch<ApiResponse<User>>("/api/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          avatar: nextAvatar,
          bloodGroup,
          district,
          upazila,
          phone: phone.trim() || null,
          lastDonatedAt: lastDonatedAt || null,
          isAvailable,
          telegramChatId: telegramChatId.trim() || null,
        }),
      });

      setUser(res.data);
      setAvatarUrl(res.data.avatar);
      setAvatarPreview(res.data.avatar);
      setAvatarFile(null);
      setIsEditing(false);
      setFeedback({
        type: "success",
        text: "Your profile has been updated successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your donor details. Your account email is locked for security.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500"
          >
            <Pencil className="size-4" />
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={cancelEditing}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-slate-50"
          >
            <X className="size-4" />
            Cancel
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
              : "border-rose-200 bg-[#fff1f2] text-rose-700"
          }`}
        >
          {feedback.type === "success" && <CheckCircle2 className="size-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center gap-5 border-b border-zinc-100 pb-6">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-rose-50 text-rose-600">
            {(isEditing ? avatarPreview : user.avatar) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={isEditing ? avatarPreview : user.avatar}
                alt={user.name}
                className="size-full object-cover"
              />
            ) : (
              <Droplet className="size-7" />
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-medium text-zinc-800">{user.name}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-xs font-medium text-rose-700">
                Blood Group: {user.bloodGroup}
              </span>
              <span className="rounded-full border border-zinc-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                Role: {getPlatformRoleLabel(user.role)}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                  user.status === "active"
                    ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                    : "border-rose-200 bg-[#fff1f2] text-rose-700"
                }`}
              >
                {user.status}
              </span>
            </div>

            {isEditing && (
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50">
                <Upload className="size-3.5" />
                <span>{avatarFile ? avatarFile.name : "Change Avatar"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Full Name
            </label>
            <input
              type="text"
              required
              disabled={!isEditing}
              value={isEditing ? name : user.name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Email Address (Read-only)
            </label>
            <input
              type="email"
              disabled
              readOnly
              value={user.email}
              className="mt-1.5 w-full rounded-md border border-zinc-200 bg-slate-100 px-3.5 py-2.5 text-sm text-zinc-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Blood Group
            </label>
            <select
              disabled={!isEditing}
              value={isEditing ? bloodGroup : user.bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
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
              District
            </label>
            <select
              disabled={!isEditing}
              value={isEditing ? district : user.district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
              }}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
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
              Upazila
            </label>
            <select
              disabled={!isEditing || !district}
              value={isEditing ? upazila : user.upazila}
              onChange={(e) => setUpazila(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
            >
              <option value="">Select Upazila</option>
              {(isEditing ? upazilas : getUpazilasByDistrict(user.district)).map(
                (u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                )
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Mobile Number (BD — Private, shared only on accept)
            </label>
            <input
              type="tel"
              disabled={!isEditing}
              value={isEditing ? phone : (user.phone ?? "")}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Last Donation Date (120-Day Cooldown)
            </label>
            <input
              type="date"
              disabled={!isEditing}
              value={
                isEditing
                  ? lastDonatedAt
                  : user.lastDonatedAt
                    ? user.lastDonatedAt.slice(0, 10)
                    : ""
              }
              onChange={(e) => setLastDonatedAt(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
            />
            {user.cooldown && !user.cooldown.isEligible && (
              <p className="mt-1 text-xs font-medium text-amber-700">
                Cooldown active: {user.cooldown.daysRemaining} days remaining
                (Eligible on {user.cooldown.nextEligibleDate})
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700">
              Telegram Chat ID (Optional — Free Instant Alerts)
            </label>
            <input
              type="text"
              disabled={!isEditing}
              value={isEditing ? telegramChatId : (user.telegramChatId ?? "")}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder="e.g. 123456789"
              className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-600"
            />
          </div>

          <div className="flex items-center gap-3 pt-6">
            <input
              id="availability-toggle"
              type="checkbox"
              disabled={!isEditing}
              checked={isEditing ? isAvailable : (user.isAvailable ?? true)}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="size-4 rounded border-zinc-300 accent-rose-600"
            />
            <label
              htmlFor="availability-toggle"
              className="text-sm font-medium text-zinc-700"
            >
              Available to receive emergency blood alerts
            </label>
          </div>
        </div>

        {isEditing && (
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving changes...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </form>

      {/* Layer 2: Club Memberships */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-[family-name:var(--font-urbanist)] text-xl font-medium text-zinc-800">
              My Club Memberships
            </h2>
            <p className="text-xs text-zinc-500">
              Blood clubs and organizations you have joined or manage.
            </p>
          </div>
          <Link
            href="/partners"
            className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-slate-50"
          >
            <Building2 className="size-3.5 text-rose-600" />
            Explore Clubs
          </Link>
        </div>

        {memberships.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-200 bg-slate-50/70 px-4 py-5 text-center text-sm text-zinc-500">
            You haven&apos;t joined any partner club yet. Visit{" "}
            <Link href="/partners" className="font-medium text-rose-600 hover:underline">
              Partner Clubs
            </Link>{" "}
            to join a local blood club.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {memberships.map((m) => (
              <div
                key={m._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-slate-50/40 p-4"
              >
                <div className="min-w-0">
                  {m.club ? (
                    <Link
                      href={`/g/${m.club.slug}`}
                      className="truncate block text-sm font-medium text-zinc-800 hover:text-rose-600"
                    >
                      {m.club.name}
                    </Link>
                  ) : (
                    <p className="text-sm font-medium text-zinc-700">Partner Club</p>
                  )}
                  <p className="text-xs text-zinc-500">
                    {m.club?.district ?? "Bangladesh"}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="rounded-full border border-rose-200 bg-[#fff1f2] px-2.5 py-0.5 text-[11px] font-medium text-rose-700">
                    {getClubRoleLabel(m.clubRole)}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${
                      m.status === "approved"
                        ? "border-[#a4f4cf] bg-[#ecfdf5] text-[#009767]"
                        : m.status === "pending"
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-rose-200 bg-[#fff1f2] text-rose-700"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
