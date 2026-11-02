"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  User as UserIcon,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Camera,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  Settings,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "@/contexts/auth/authContext";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { getImageUrl } from "@/lib/imageUrl";

import {
  getProfile,
  updateProfile,
  uploadProfileAvatar,
  removeProfileAvatar,
} from "@/features/profile/services/profile";

import type { ProfileUpdatePayload } from "@/features/auth/types";

import PageHeaderCard from "@/components/cards/HeroCard";

// ============================================================
// HELPERS
// ============================================================

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
};

const getInitials = (name?: string) => {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

// ============================================================
// REUSABLE COMPONENTS
// ============================================================

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {action}
    </div>
  );
}

function ProfileField({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: string | null;
  icon: React.ElementType;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function FormInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </span>

      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="block w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50"
      />
    </label>
  );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function ProfilePage() {
  const queryClient = useQueryClient();

  const { refreshUser } = useAuth();

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [editingProfile, setEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
  });

  const [errorMessage, setErrorMessage] = useState("");

  // ----------------------------------------------------------
  // PROFILE QUERY
  // ----------------------------------------------------------

  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: queryKeys.profile.details,
    queryFn: getProfile,
    staleTime: 1000 * 60 * 5,
  });

  // ----------------------------------------------------------
  // SYNC PROFILE FORM
  // ----------------------------------------------------------

  useEffect(() => {
    if (profile) {
      setProfileForm({
        name: profile.name || "",
        phone: profile.phone || "",
      });
    }
  }, [profile]);

  // ----------------------------------------------------------
  // INVALIDATION
  // ----------------------------------------------------------

  const refreshProfileData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.profile.details,
      }),
      queryClient.invalidateQueries({
        queryKey: queryKeys.auth.currentUser,
      }),
    ]);

    await refreshUser();
  };

  // ----------------------------------------------------------
  // UPDATE PROFILE
  // ----------------------------------------------------------

  const profileMutation = useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => updateProfile(payload),

    onSuccess: async () => {
      setEditingProfile(false);
      setErrorMessage("");

      await refreshProfileData();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to update your profile.");
    },
  });

  // ----------------------------------------------------------
  // UPLOAD AVATAR
  // ----------------------------------------------------------

  const avatarMutation = useMutation({
    mutationFn: uploadProfileAvatar,

    onSuccess: async () => {
      setErrorMessage("");
      await refreshProfileData();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to upload your image.");
    },
  });

  // ----------------------------------------------------------
  // REMOVE AVATAR
  // ----------------------------------------------------------

  const removeAvatarMutation = useMutation({
    mutationFn: removeProfileAvatar,

    onSuccess: async () => {
      setErrorMessage("");
      await refreshProfileData();
    },

    onError: (error: Error) => {
      setErrorMessage(error.message || "Unable to remove your image.");
    },
  });

  // ----------------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------------

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const payload: ProfileUpdatePayload = {
      name: profileForm.name.trim(),
      phone: profileForm.phone.trim() || null,
    };

    profileMutation.mutate(payload);
  };

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage("Only JPG, PNG and WebP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("Your image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setErrorMessage("");
    avatarMutation.mutate(file);

    event.target.value = "";
  };

  const isAvatarUpdating =
    avatarMutation.isPending || removeAvatarMutation.isPending;

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (profileLoading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:py-10 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-40 rounded-2xl bg-slate-200" />

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="h-80 rounded-2xl bg-white shadow-sm" />
              <div className="h-80 rounded-2xl bg-white shadow-sm" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ----------------------------------------------------------
  // ERROR
  // ----------------------------------------------------------

  if (profileError || !profile) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-5">
        <div className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
            <AlertCircle size={27} className="text-rose-500" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Unable to load your profile
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Something went wrong while retrieving your account information.
            Please try again.
          </p>

          <button
            type="button"
            onClick={() => refetchProfile()}
            className="mt-6 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  const avatarUrl = profile.avatar ? getImageUrl(profile.avatar) : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>
        {/* PAGE HEADER */}

        <PageHeaderCard
          eyebrow="My Account"
          title="Profile Settings"
          description="Manage your personal information and profile photo."
          icon={<Settings size={29} />}
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-white/80"
          iconColor="text-emerald-700"
          className="mb-8 p-6 sm:p-8 lg:p-10"
        />

        {/* ERROR MESSAGE */}

        {errorMessage && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <p className="flex-1">{errorMessage}</p>

            <button
              type="button"
              onClick={() => setErrorMessage("")}
              aria-label="Dismiss error"
              className="shrink-0 transition hover:text-rose-900"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* PROFILE AND PERSONAL INFORMATION */}

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* PROFILE PHOTO */}

          <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm lg:col-span-1">
            <div className="h-24 bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500" />

            <div className="px-5 pb-6 sm:px-6">
              <div className="-mt-12 flex flex-col items-center text-center">
                <div className="relative h-24 w-24 overflow-hidden rounded-2xl border-4 border-white bg-emerald-50 shadow-sm">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={`${profile.name}'s profile picture`}
                      fill
                      unoptimized
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl font-black text-emerald-700">
                      {getInitials(profile.name)}
                    </div>
                  )}

                  {isAvatarUpdating && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white">
                      <Loader2 className="animate-spin" size={24} />
                    </div>
                  )}
                </div>

                <h2 className="mt-4 text-xl font-black text-slate-900">
                  {profile.name}
                </h2>

                <p className="mt-1 break-all text-sm text-slate-500">
                  {profile.email}
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold capitalize text-emerald-700">
                    {profile.role?.toLowerCase() || "User"}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                      profile.isVerified
                        ? "bg-blue-50 text-blue-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    <ShieldCheck size={13} />
                    {profile.isVerified ? "Verified" : "Unverified"}
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-100 pt-5">
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                <button
                  type="button"
                  disabled={isAvatarUpdating}
                  onClick={() => avatarInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {avatarMutation.isPending ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Camera size={17} />
                  )}

                  {avatarMutation.isPending ? "Uploading..." : "Change photo"}
                </button>

                {profile.avatar && (
                  <button
                    type="button"
                    disabled={isAvatarUpdating}
                    onClick={() => {
                      if (window.confirm("Remove your profile picture?")) {
                        removeAvatarMutation.mutate();
                      }
                    }}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    {removeAvatarMutation.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Remove photo
                  </button>
                )}

                <p className="mt-3 text-center text-xs leading-5 text-slate-400">
                  JPG, PNG or WebP. Maximum file size: 5MB.
                </p>
              </div>

              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <CalendarDays size={16} />
                  <span className="text-xs font-semibold">Member since</span>
                </div>

                <p className="mt-2 text-sm font-bold text-slate-800">
                  {formatDate(profile.createdAt)}
                </p>
              </div>
            </div>
          </section>

          {/* PERSONAL INFORMATION */}

          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7 lg:col-span-2">
            <SectionHeading
              eyebrow="Account Details"
              title="Personal Information"
              description="View and manage the information associated with your account."
              action={
                !editingProfile ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileForm({
                        name: profile.name || "",
                        phone: profile.phone || "",
                      });

                      setEditingProfile(true);
                      setErrorMessage("");
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <Pencil size={15} />
                    Edit details
                  </button>
                ) : undefined
              }
            />

            {!editingProfile ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <ProfileField
                  label="Full name"
                  value={profile.name}
                  icon={UserIcon}
                />

                <ProfileField
                  label="Email address"
                  value={profile.email}
                  icon={Mail}
                />

                <ProfileField
                  label="Phone number"
                  value={profile.phone}
                  icon={Phone}
                />

                <ProfileField
                  label="Account type"
                  value={profile.role?.toLowerCase() || "User"}
                  icon={ShieldCheck}
                />
              </div>
            ) : (
              <form onSubmit={handleProfileSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormInput
                    label="Full name"
                    value={profileForm.name}
                    onChange={(value) =>
                      setProfileForm((previous) => ({
                        ...previous,
                        name: value,
                      }))
                    }
                    placeholder="Enter your full name"
                    required
                  />

                  <FormInput
                    label="Phone number"
                    value={profileForm.phone}
                    onChange={(value) =>
                      setProfileForm((previous) => ({
                        ...previous,
                        phone: value,
                      }))
                    }
                    placeholder="024 000 0000"
                    type="tel"
                  />
                </div>

                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Mail size={17} />
                    <span className="text-sm font-semibold">Email address</span>
                  </div>

                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {profile.email}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Your email address cannot be changed here.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProfile(false);
                      setProfileForm({
                        name: profile.name || "",
                        phone: profile.phone || "",
                      });
                    }}
                    disabled={profileMutation.isPending}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={
                      profileMutation.isPending || !profileForm.name.trim()
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {profileMutation.isPending && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    Save changes
                  </button>
                </div>
              </form>
            )}

            {!editingProfile && (
              <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />

                <div>
                  <p className="text-sm font-bold text-emerald-900">
                    Account security
                  </p>

                  <p className="mt-1 text-xs leading-5 text-emerald-800">
                    Your account is{" "}
                    {profile.isVerified ? "verified" : "not yet verified"}. Keep
                    your contact information up to date.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
