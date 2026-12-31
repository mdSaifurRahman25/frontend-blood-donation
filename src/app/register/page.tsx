"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Droplet,
  Loader2,
  Upload,
  UserPlus,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PasswordInput } from "@/components/ui/password-input";
import { DISTRICT_NAMES, getUpazilasByDistrict } from "@/data/bd-locations";
import { API_BASE_URL } from "@/lib/api";
import { uploadImageToImgBB } from "@/lib/imgbb";
import { useAuth } from "@/providers/auth-provider";
import { BLOOD_GROUPS, type BloodGroup } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upazilas = district ? getUpazilasByDistrict(district) : [];

  function handleDistrictChange(nextDistrict: string) {
    setDistrict(nextDistrict);
    setUpazila("");
  }

  function handleAvatarChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setAvatarFile(file);
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setAvatarPreview(objectUrl);
    } else {
      setAvatarPreview("");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }
    if (!district || !upazila) {
      setError("Please select both your district and upazila.");
      return;
    }

    setSubmitting(true);
    try {
      let avatarUrl = "";
      if (avatarFile) {
        avatarUrl = await uploadImageToImgBB(avatarFile);
      }

      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim() || undefined,
        password,
        avatar: avatarUrl,
        bloodGroup,
        district,
        upazila,
      });

      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff1f2] via-white to-white pt-28 pb-16 px-4">
        <div className="mx-auto max-w-xl">
          <div className="mb-8 text-center">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-rose-200 bg-white pr-3 text-sm text-zinc-600">
              <span className="flex size-8 items-center justify-center rounded-full bg-rose-600 text-white">
                <UserPlus className="size-4" />
              </span>
              Donor Registration
            </span>
            <h1 className="mt-4 font-[family-name:var(--font-urbanist)] text-3xl font-medium tracking-tight text-zinc-800 md:text-4xl">
              Join BloodLink as a Donor
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Create your donor profile to respond to urgent requests and save lives across Bangladesh.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 space-y-5"
          >
            <a
              href={`${API_BASE_URL}/api/auth/google`}
              className="flex w-full items-center justify-center gap-2.5 rounded-md border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-slate-50"
            >
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Sign up quickly with Google
            </a>

            <div className="relative flex items-center justify-center">
              <span className="w-full border-t border-zinc-200" />
              <span className="bg-white px-3 text-xs text-zinc-400">
                or register with details
              </span>
              <span className="w-full border-t border-zinc-200" />
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-[#fff1f2] px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            {/* Avatar Upload */}
            <div className="flex items-center gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-rose-50 text-rose-600">
                {avatarPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <Droplet className="size-6" />
                )}
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-zinc-700">
                  Profile Photo (imgBB)
                </label>
                <label className="mt-1.5 inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-300 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-slate-50">
                  <Upload className="size-3.5" />
                  <span>{avatarFile ? avatarFile.name : "Choose image file"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
                <p className="mt-1 text-xs text-zinc-400">
                  PNG, JPG up to 5MB. Uploaded securely via imgBB.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700">
                Mobile Number (BD — Private, for emergency alerts)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className="mt-1.5 w-full rounded-md border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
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

              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  District
                </label>
                <select
                  required
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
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
                  Upazila
                </label>
                <select
                  required
                  disabled={!district}
                  value={upazila}
                  onChange={(e) => setUpazila(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-800 outline-none focus:border-rose-500 disabled:bg-slate-50 disabled:text-zinc-400"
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
                  Password
                </label>
                <PasswordInput
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700">
                  Confirm Password
                </label>
                <PasswordInput
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-rose-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-500 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Donor Account
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <p className="text-center text-sm text-zinc-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-rose-600 hover:underline"
              >
                Log in here
              </Link>
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
