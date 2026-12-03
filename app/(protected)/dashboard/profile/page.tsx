"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Camera,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Settings,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import PageHeaderCard from "@/components/cards/HeroCard";
import { useAuth } from "@/contexts/auth/authContext";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { getImageUrl } from "@/lib/imageUrl";
import {
  getProfile,
  removeProfileAvatar,
  uploadProfileAvatar,
} from "@/features/profile/services/profile";
import { ProfileDetailsForm } from "@/features/profile/components//ProfileDetailsForm";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_AVATAR_SIZE = 5 * 1024 * 1024;

const formatDate = (date?: string) => {
  if (!date) return "Not available";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Not available";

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

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [editingProfile, setEditingProfile] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

  const refreshProfileData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.details }),
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser }),
    ]);
    await refreshUser();
  };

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

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (file.size > MAX_AVATAR_SIZE) {
      setErrorMessage("Your image must be smaller than 5MB.");
      return;
    }

    setErrorMessage("");
    avatarMutation.mutate(file);
  };

  const isAvatarUpdating =
    avatarMutation.isPending || removeAvatarMutation.isPending;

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
            Something went wrong while retrieving your account information. Please
            try again.
          </p>
          <Button
            type="button"
            onClick={() => refetchProfile()}
            className="mt-6 bg-emerald-600 hover:bg-emerald-700"
          >
            Try again
          </Button>
        </div>
      </main>
    );
  }

  const avatarUrl = profile.avatar ? getImageUrl(profile.avatar) : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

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

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Profile Photo */}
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
                <Input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleAvatarChange}
                />

                <Button
                  type="button"
                  disabled={isAvatarUpdating}
                  onClick={() => avatarInputRef.current?.click()}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {avatarMutation.isPending ? (
                    <Loader2 size={17} className="mr-2 animate-spin" />
                  ) : (
                    <Camera size={17} className="mr-2" />
                  )}
                  {avatarMutation.isPending ? "Uploading..." : "Change photo"}
                </Button>

                {profile.avatar && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isAvatarUpdating}
                    onClick={() => {
                      if (window.confirm("Remove your profile picture?")) {
                        removeAvatarMutation.mutate();
                      }
                    }}
                    className="mt-2 w-full text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    {removeAvatarMutation.isPending ? (
                      <Loader2 size={16} className="mr-2 animate-spin" />
                    ) : (
                      <Trash2 size={16} className="mr-2" />
                    )}
                    Remove photo
                  </Button>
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

          {/* Personal Information */}
          <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7 lg:col-span-2">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Account Details
                </p>
                <h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                  Personal Information
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View and manage the information associated with your account.
                </p>
              </div>

              {!editingProfile && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingProfile(true);
                    setErrorMessage("");
                  }}
                >
                  <Pencil size={15} className="mr-2" />
                  Edit details
                </Button>
              )}
            </div>

            {!editingProfile ? (
              <>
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
                      {profile.isVerified ? "verified" : "not yet verified"}.
                      Keep your contact information up to date.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <ProfileDetailsForm
                initialName={profile.name}
                initialPhone={profile.phone}
                email={profile.email}
                onCancel={() => setEditingProfile(false)}
                onSuccess={() => setEditingProfile(false)}
                onError={setErrorMessage}
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
