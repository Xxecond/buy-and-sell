"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Store,
  Clock3,
  XCircle,
  CheckCircle,
  ArrowLeft,
  ShieldCheck,
  Package,
  CircleDollarSign,
  Users,
  ArrowRight,
  MapPin,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import {
  submitSellerRequest,
  getSellerRequest,
  SellerRequest,
} from "@/features/seller/services/seller";
import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";
import { useCategories } from "@/features/category/hooks/useCategories";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: number;
  name: string;
  parentId?: number | null;
}

const benefits = [
  {
    icon: Store,
    title: "Your storefront",
    description: "Build your presence",
  },
  {
    icon: Package,
    title: "Manage products",
    description: "List and manage items",
  },
  {
    icon: CircleDollarSign,
    title: "Track earnings",
    description: "Monitor your sales",
  },
];

const inputClassName =
  "block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400";

export default function SellerRequestPage() {
  const { user } = useAuth();

  const { data: categories = [], isLoading: loadingCategories } =
    useCategories();

  const mainCategories = (categories as Category[]).filter(
    (category) => !category.parentId,
  );

  const [request, setRequest] = useState<SellerRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [mainCategoryId, setMainCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");

  const [form, setForm] = useState({
    businessName: "",
    businessType: "",
    description: "",
    phone: "",
    address: "",
  });

  const selectedMainCategory = mainCategories.find(
    (category) => category.id === Number(mainCategoryId),
  );

  const subcategories = (categories as Category[]).filter(
    (category) => category.parentId === Number(mainCategoryId),
  );

  const selectedSubcategory = subcategories.find(
    (category) => category.id === Number(subcategoryId),
  );

  useEffect(() => {
    const loadSellerRequest = async () => {
      try {
        const data = await getSellerRequest();
        setRequest(data);
      } catch (error) {
        console.error("Failed to load seller request:", error);
      } finally {
        setLoading(false);
      }
    };

    loadSellerRequest();
  }, []);

  // ==========================================
  // ALREADY A SELLER
  // ==========================================
  if (user?.role === "SELLER") {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center px-5 py-10 lg:px-8">
          <section className="w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-6 py-10 text-center sm:px-10 sm:py-14">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle
                  size={38}
                  strokeWidth={2}
                  className="text-emerald-700"
                />
              </div>

              <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-700">
                Seller Center
              </p>

              <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                Your Seller Account is Active
              </h1>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-600 sm:text-base">
                You have full access to the Seller Center. Start listing your
                products, managing your store, and growing your business.
              </p>

              <Link href="/dashboard/seller">
                <Button variant="special" className="mt-7 max-w-sm">
                  Go to Seller Dashboard
                  <ArrowRight size={17} />
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl px-5 py-10 lg:px-8 lg:py-14">
          <div className="mb-6 h-4 w-32 animate-pulse rounded bg-slate-200" />

          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="space-y-4 p-6 sm:p-8">
              <div className="h-14 w-14 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />

              <div className="grid grid-cols-3 gap-3 pt-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-24 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>

              <div className="space-y-4 pt-4">
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // ==========================================
  // EXISTING REQUEST
  // ==========================================
  if (request) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-3xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          {/* PENDING */}
          {request.status === "PENDING" && (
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
                      Submitted on{" "}
                      {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="mb-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
                  <div className="flex gap-3">
                    <Clock3
                      size={19}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <p className="text-sm leading-6 text-amber-800">
                      Your seller application is being reviewed by our team.
                      This usually takes 1–3 business days. We&apos;ll notify
                      you once a decision has been made.
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="mb-4 text-lg font-bold text-slate-900">
                    Application Details
                  </h2>

                  <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100">
                    <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm text-slate-500">
                        Business Name
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {request.businessName}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm text-slate-500">
                        Business Category
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {request.businessType}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm text-slate-500">
                        Phone Number
                      </span>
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
              </div>
            </section>
          )}

          {/* REJECTED */}
          {request.status === "REJECTED" && (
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
                    Unfortunately, your application was not approved at this
                    time. You can apply again with updated information.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setRequest(null);
                    setMainCategoryId("");
                    setSubcategoryId("");
                    setForm({
                      businessName: "",
                      businessType: "",
                      description: "",
                      phone: "",
                      address: "",
                    });
                  }}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Apply Again
                  <ArrowRight size={17} />
                </button>
              </div>
            </section>
          )}

          {/* APPROVED */}
          {request.status === "APPROVED" && (
            <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 text-center sm:p-10">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                  <CheckCircle size={38} className="text-emerald-700" />
                </div>

                <p className="mt-6 text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Seller Application
                </p>

                <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Application Approved!
                </h1>

                <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
                  Your seller account is now active. You can start listing
                  products and managing your store.
                </p>

                <Link
                  href="/dashboard/seller"
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-md"
                >
                  Go to Seller Dashboard
                  <ArrowRight size={17} />
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>
    );
  }

  // ==========================================
  // SUBMIT APPLICATION
  // ==========================================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedMainCategory) {
      setError("Please select a main business category.");
      return;
    }

    if (subcategories.length > 0 && !selectedSubcategory) {
      setError("Please select a subcategory.");
      return;
    }

    setSubmitting(true);

    try {
      const businessType = selectedSubcategory
        ? `${selectedMainCategory.name} > ${selectedSubcategory.name}`
        : selectedMainCategory.name;

      await submitSellerRequest({
        ...form,
        businessType,
      });

      const updated = await getSellerRequest();
      setRequest(updated);
    } catch (err: unknown) {
      setError(
        typeof err === "string"
          ? err
          : "Failed to submit application. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // APPLICATION FORM
  // ==========================================
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-5 py-7 sm:py-10 lg:px-8 lg:py-12">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          {/* Form Header */}
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 sm:p-8 lg:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-100">
                <Store size={30} className="text-emerald-700" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Seller Program
                </p>

                <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                  Become a Seller
                </h1>

                <p className="mt-1 max-w-xl text-sm leading-6 text-slate-600">
                  Join our marketplace and start selling your products to
                  customers.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            {/* Benefits */}
            <div className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                What you&apos;ll get
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {benefits.map((benefit) => {
                  const Icon = benefit.icon;

                  return (
                    <div
                      key={benefit.title}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-emerald-100 hover:bg-emerald-50/50"
                    >
                      <div className="flex items-center gap-3 sm:block">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
                          <Icon size={19} className="text-emerald-700" />
                        </div>

                        <div className="sm:mt-3">
                          <p className="text-sm font-bold text-slate-800">
                            {benefit.title}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-500">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Application Form */}
            <div className="border-t border-slate-100 pt-8">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Business Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Tell us a little about your business so we can review your
                  application.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Business Name */}
                <div>
                  <label
                    htmlFor="businessName"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Business Name
                  </label>

                  <Input
                    id="businessName"
                    type="text"
                    autoComplete="organization"
                    required
                    placeholder="e.g. Andrews Fashion Store"
                    value={form.businessName}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        businessName: e.target.value,
                      }))
                    }
                    className={inputClassName}
                  />
                </div>

                {/* Main Category */}
                <div>
                  <label
                    htmlFor="mainCategory"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Main Business Category
                  </label>

                  <div className="relative">
                    <Select
                      value={mainCategoryId}
                      onValueChange={(value) => {
                        setMainCategoryId(value);
                        setSubcategoryId("");
                      }}
                      disabled={
                        loadingCategories || mainCategories.length === 0
                      }
                    >
                      <SelectTrigger
                        id="mainCategory"
                        className={`${inputClassName} w-full`}
                      >
                        <SelectValue
                          placeholder={
                            loadingCategories
                              ? "Loading categories..."
                              : mainCategories.length === 0
                                ? "No categories available"
                                : "Select a main category"
                          }
                        />
                      </SelectTrigger>

                      <SelectContent>
                        {mainCategories.map((category) => (
                          <SelectItem
                            key={category.id}
                            value={String(category.id)}
                          >
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <ChevronDown
                      size={17}
                      className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>

                  {!loadingCategories && mainCategories.length === 0 && (
                    <p className="mt-1.5 text-xs text-amber-600">
                      No categories are currently available. Please try again
                      later.
                    </p>
                  )}
                </div>

                {/* Subcategory */}
                {selectedMainCategory && subcategories.length > 0 && (
                  <div>
                    <label
                      htmlFor="subcategory"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Subcategory
                    </label>

                    <div className="relative">
                      <Select
                        value={subcategoryId}
                        onValueChange={setSubcategoryId}
                        disabled={subcategories.length === 0}
                      >
                        <SelectTrigger
                          id="subcategory"
                          className={`${inputClassName} w-full`}
                        >
                          <SelectValue placeholder="Select a subcategory" />
                        </SelectTrigger>

                        <SelectContent>
                          {subcategories.map((category) => (
                            <SelectItem
                              key={category.id}
                              value={String(category.id)}
                            >
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <ChevronDown
                        size={17}
                        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                    </div>
                  </div>
                )}

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Phone Number
                  </label>

                  <Input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    placeholder="024 123 4567"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        phone: e.target.value,
                      }))
                    }
                    className={inputClassName}
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Use a phone number where our team can reach you if needed.
                  </p>
                </div>

                {/* Business Address */}
                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"
                  >
                    <MapPin size={15} className="text-emerald-600" />
                    Business Address
                  </label>

                  <Input
                    id="address"
                    type="text"
                    required
                    placeholder="e.g. McCarthy Hill, Accra"
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        address: e.target.value,
                      }))
                    }
                    className={inputClassName}
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Provide the location where your business operates.
                  </p>
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Business Description
                  </label>

                  <Textarea
                    id="description"
                    autoComplete="off"
                    required
                    rows={4}
                    placeholder="Tell us about your business, what you sell, and why you want to join the marketplace..."
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                  />

                  <p className="mt-1.5 text-xs text-slate-400">
                    Give us enough information to understand what your business
                    offers.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="flex gap-3">
                      <XCircle
                        size={18}
                        className="mt-0.5 shrink-0 text-red-500"
                      />
                      <p className="text-sm leading-5 text-red-700">{error}</p>
                    </div>
                  </div>
                )}

                {/* Trust Message */}
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck
                      size={19}
                      className="mt-0.5 shrink-0 text-emerald-600"
                    />

                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        Your information is secure
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Your application details are only used for reviewing
                        your seller application.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  variant="special"
                  disabled={
                    submitting ||
                    loadingCategories ||
                    mainCategories.length === 0
                  }
                  className="w-full"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <ArrowRight size={17} />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* Bottom Note */}
        <div className="mt-5 flex items-start justify-center gap-2 px-3 text-center">
          <Users size={15} className="mt-0.5 shrink-0 text-slate-400" />

          <p className="text-xs leading-5 text-slate-400">
            Applications are reviewed individually. Approval gives you access to
            the Seller Center and product management tools.
          </p>
        </div>
      </div>
    </main>
  );
}
