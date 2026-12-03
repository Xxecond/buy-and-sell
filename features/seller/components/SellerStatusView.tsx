"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Clock3,
  MapPin,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SellerRequest } from "@/features/seller/services/seller";

interface SellerStatusViewProps {
  isActiveSeller?: boolean;
  request: SellerRequest | null;
  onReapply: () => void;
}

export function SellerStatusView({
  isActiveSeller,
  request,
  onReapply,
}: SellerStatusViewProps) {
  if (isActiveSeller || request?.status === "APPROVED") {
    return (
      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-10 text-center sm:px-10 sm:py-14">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle size={38} strokeWidth={2} className="text-emerald-700" />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-700">
            Seller Center
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {isActiveSeller
              ? "Your Seller Account is Active"
              : "Application Approved!"}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
            You have full access to the Seller Center. Start listing your
            products, managing your store, and growing your business.
          </p>
          <Button variant="special" asChild className="mt-7 max-w-sm">
            <Link href="/dashboard/seller">
              Go to Seller Dashboard
              <ArrowRight size={17} />
            </Link>
          </Button>
        </div>
      </section>
    );
  }

  if (!request) return null;

  if (request.status === "PENDING") {
    return (
      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <div className="bg-gradient-to-br from-amber-50 via-white to-yellow-50 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100">
              <Clock3 size={28} className="text-amber-600" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
                Seller Application
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900">
                Application Under Review
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Submitted on {new Date(request.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="mb-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
            <div className="flex gap-3">
              <Clock3 size={19} className="mt-0.5 shrink-0 text-amber-600" />
              <p className="text-sm leading-6 text-amber-800">
                Your seller application is being reviewed by our team. This
                usually takes 1–3 business days. We&apos;ll notify you once a
                decision has been made.
              </p>
            </div>
          </div>

          <h2 className="mb-4 text-lg font-bold text-slate-900">
            Application Details
          </h2>

          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
            <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-500">Business Name</span>
              <span className="text-sm font-semibold text-slate-900">
                {request.businessName}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-500">Business Category</span>
              <span className="text-sm font-semibold text-slate-900">
                {request.businessType}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-500">Phone Number</span>
              <span className="text-sm font-semibold text-slate-900">
                {request.phone}
              </span>
            </div>
            <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
              <span className="flex items-center gap-1.5 text-sm text-slate-500">
                <MapPin size={15} />
                Business Address
              </span>
              <span className="max-w-md text-sm font-semibold text-slate-900 sm:text-right">
                {request.address}
              </span>
            </div>
            <div className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm text-slate-500">Status</span>
              <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                Pending Review
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-red-50 via-white to-rose-50 p-6 text-center sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
          <XCircle size={38} className="text-red-500" />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-widest text-red-600">
          Seller Application
        </p>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          Application Not Approved
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Reviewed on {new Date(request.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="p-6 sm:p-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 sm:p-5">
          <p className="text-sm leading-6 text-red-700">
            Unfortunately, your application was not approved at this time. You
            can apply again with updated information.
          </p>
        </div>

        <Button
          type="button"
          variant="special"
          onClick={onReapply}
          className="mt-6 w-full"
        >
          Apply Again
          <ArrowRight size={17} />
        </Button>
      </div>
    </section>
  );
}
