"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";
import {
  useRemoveProfilePhoto,
  useUpdateProfile,
  useUploadProfilePhoto,
} from "@/features/profile/hooks/useProfile";

import { Gender, ProfileUpdatePayload } from "@/features/auth/types";
import { getImageUrl } from "@/lib/imageUrl";

const genderOptions: { label: string; value: Gender }[] = [
  { label: "Male", value: "MALE" },
  { label: "Female", value: "FEMALE" },
  { label: "Other", value: "OTHER" },
  { label: "Prefer not to say", value: "PREFER_NOT_TO_SAY" },
];

export default function ProfilePage() {
  const { user } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateProfileMutation = useUpdateProfile();
  const uploadPhotoMutation = useUploadProfilePhoto();
  const removePhotoMutation = useRemoveProfilePhoto();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    gender: "",
    dateOfBirth: "",
  });

  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name ?? "",
      phone: user.phone ?? "",
      gender: user.gender ?? "",
      dateOfBirth: user.dateOfBirth
        ? new Date(user.dateOfBirth).toISOString().slice(0, 10)
        : "",
    });
  }, [user]);

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 px-5 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <CircleUserRound size={42} className="mx-auto text-slate-300" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Profile unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in to view your profile information.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-flex rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  const avatarUrl = preview || getImageUrl(user.avatar);

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const isSaving =
    updateProfileMutation.isPending ||
    uploadPhotoMutation.isPending ||
    removePhotoMutation.isPending;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePhotoSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Your profile photo must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    setPreview(objectUrl);

    try {
      await uploadPhotoMutation.mutateAsync(file);
      setMessage("Profile photo updated successfully.");
    } catch (err) {
      setPreview(null);
      setError(
        typeof err === "string" ? err : "Unable to upload your profile photo.",
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
      event.target.value = "";
    }
  };

  const handleRemovePhoto = async () => {
    if (!user.avatar || removePhotoMutation.isPending) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile photo?",
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await removePhotoMutation.mutateAsync();
      setPreview(null);
      setMessage("Profile photo removed successfully.");
    } catch (err) {
      setError(
        typeof err === "string" ? err : "Unable to remove your profile photo.",
      );
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const payload: ProfileUpdatePayload = {
      name: form.name.trim(),
      phone: form.phone.trim() || null,
      gender: (form.gender || null) as Gender | null,
      dateOfBirth: form.dateOfBirth || null,
    };

    try {
      await updateProfileMutation.mutateAsync(payload);
      setMessage("Your profile information has been updated.");
    } catch (err) {
      setError(
        typeof err === "string" ? err : "Unable to update your profile.",
      );
    }
  };

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-GH", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-5 py-7 sm:py-10 lg:px-8">
        {/* Page Header */}
        <div className="mb-7">
          <Link
            href="/dashboard"
            className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </Link>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
              My Account
            </p>

            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Personal Profile
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Manage your personal information and keep your account details up
              to date.
            </p>
          </div>
        </div>

        {/* Profile Overview */}
        <section className="mb-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="h-24 bg-gradient-to-r from-emerald-100 via-white to-teal-100 sm:h-32" />

          <div className="px-5 pb-6 sm:px-7">
            <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-emerald-100 shadow-md sm:h-28 sm:w-28">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={`${user.name}'s profile photo`}
                      fill
                      sizes="112px"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-black text-emerald-700">
                      {initials || "U"}
                    </span>
                  )}
                </div>

                <div className="min-w-0 pb-1">
                  <h2 className="truncate text-xl font-black text-slate-900 sm:text-2xl">
                    {user.name}
                  </h2>

                  <p className="mt-1 truncate text-sm text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:pb-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold capitalize text-emerald-700">
                  <ShieldCheck size={14} />
                  {user.role.toLowerCase()}
                </span>

                {user.isVerified && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                    <CheckCircle2 size={14} />
                    Verified
                  </span>
                )}
              </div>
            </div>

            {/* Photo Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoSelection}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploadPhotoMutation.isPending ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Camera size={17} />
                )}
                Change Photo
              </button>

              {user.avatar && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                >
                  <Trash2 size={16} />
                  Remove Photo
                </button>
              )}

              <span className="text-xs text-slate-400">
                JPG, PNG or WebP. Maximum 5 MB.
              </span>
            </div>
          </div>
        </section>

        {/* Feedback */}
        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={18} />
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <div className="grid gap-7 lg:grid-cols-3">
          {/* Personal Information */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                  <UserRound size={20} className="text-emerald-700" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Personal Information
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Update your personal details.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="email"
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-500 outline-none"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Your email address cannot be changed here.
                </p>
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                    placeholder="e.g. 024 123 4567"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Gender */}
                <div>
                  <label
                    htmlFor="gender"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Gender
                  </label>

                  <select
                    id="gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  >
                    <option value="">Select gender</option>

                    {genderOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date of Birth */}
                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Date of Birth
                  </label>

                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={form.dateOfBirth}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={isSaving || !form.name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updateProfileMutation.isPending && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            </form>
          </section>

          {/* Account Information */}
          <aside className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-bold text-slate-900">Account Information</h2>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Account Type
                  </p>
                  <p className="mt-1 text-sm font-bold capitalize text-slate-800">
                    {user.role.toLowerCase()}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Verification Status
                  </p>

                  <p
                    className={`mt-1 inline-flex items-center gap-1.5 text-sm font-bold ${
                      user.isVerified ? "text-emerald-700" : "text-amber-600"
                    }`}
                  >
                    {user.isVerified ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <ShieldCheck size={16} />
                    )}

                    {user.isVerified ? "Verified" : "Not verified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Member Since
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {formattedDate}
                  </p>
                </div>
              </div>
            </section>

            {/* Delivery Addresses */}
            <Link
              href="/profile/addresses"
              className="group block rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50">
                  <MapPin size={21} className="text-emerald-700" />
                </div>

                <ChevronRight
                  size={19}
                  className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700"
                />
              </div>

              <h3 className="mt-4 font-bold text-slate-900">
                Delivery Addresses
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Manage your saved delivery locations and default address.
              </p>

              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-700">
                Manage Addresses
                <ChevronRight size={16} />
              </span>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
