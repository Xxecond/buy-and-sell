"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  MapPin,
  ShieldCheck,
  Store,
  Users,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/features/category/hooks/useCategories";
import {
  submitSellerRequest,
  type SellerRequest,
} from "@/features/seller/services/seller";
import { SELLER_BENEFITS } from "../constants/seller-benefits";
import {
  sellerApplicationSchema,
  type SellerApplicationValues,
} from "../schemas/schema";

interface Category {
  id: number;
  name: string;
  parentId?: number | null;
}

interface SellerApplicationFormProps {
  initialValues?: Partial<SellerApplicationValues>;
  onSuccess: (request: SellerRequest) => void;
}

const fieldControlClass =
  "rounded-xl border-slate-400 bg-white px-4 py-3 text-slate-700 focus-visible:border-emerald-400 focus-visible:ring-emerald-100";

export function SellerApplicationForm({
  initialValues,
  onSuccess,
}: SellerApplicationFormProps) {
  const { data: rawCategories = [], isLoading: loadingCategories } =
    useCategories();

  const categories = rawCategories as Category[];

  const mainCategories = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  );

  const form = useForm<SellerApplicationValues>({
    resolver: zodResolver(sellerApplicationSchema),
    defaultValues: {
      businessName: initialValues?.businessName ?? "",
      mainCategoryId: initialValues?.mainCategoryId ?? "",
      subcategoryId: initialValues?.subcategoryId ?? "",
      phone: initialValues?.phone ?? "",
      address: initialValues?.address ?? "",
      description: initialValues?.description ?? "",
    },
  });

  const watchedMainCategoryId = form.watch("mainCategoryId");

  const subcategories = useMemo(
    () =>
      categories.filter(
        (category) => category.parentId === Number(watchedMainCategoryId),
      ),
    [categories, watchedMainCategoryId],
  );

  const onSubmit = async (values: SellerApplicationValues) => {
    form.clearErrors("root");

    const mainCategory = mainCategories.find(
      (cat) => String(cat.id) === values.mainCategoryId,
    );

    if (!mainCategory) {
      form.setError("mainCategoryId", {
        message: "Select a valid main category.",
      });
      return;
    }

    if (subcategories.length > 0 && !values.subcategoryId) {
      form.setError("subcategoryId", {
        message: "Select a subcategory.",
      });
      return;
    }

    const subcategory = subcategories.find(
      (cat) => String(cat.id) === values.subcategoryId,
    );

    const businessType = subcategory
      ? `${mainCategory.name} > ${subcategory.name}`
      : mainCategory.name;

    try {
      const created = await submitSellerRequest({
        businessName: values.businessName,
        businessType,
        phone: values.phone,
        address: values.address,
        description: values.description,
      });

      onSuccess(created);
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Failed to submit application. Please try again.",
      });
    }
  };

  const isDisabled =
    form.formState.isSubmitting ||
    loadingCategories ||
    mainCategories.length === 0;

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        {/* Header */}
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
              {SELLER_BENEFITS.map((benefit) => {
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

          {/* Form */}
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

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-5"
              >
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-slate-700">
                        Business Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          autoComplete="organization"
                          placeholder="e.g. Shoply Fashion Store"
                          className={fieldControlClass}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="mainCategoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-slate-700">
                        Main Business Category
                      </FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value);
                          form.setValue("subcategoryId", "");
                        }}
                        disabled={
                          loadingCategories || mainCategories.length === 0
                        }
                      >
                        <FormControl>
                          <SelectTrigger
                            className={`${fieldControlClass} h-auto w-full`}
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
                        </FormControl>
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
                      {!loadingCategories && mainCategories.length === 0 && (
                        <FormDescription className="text-amber-600">
                          No categories are currently available. Please try
                          again later.
                        </FormDescription>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {watchedMainCategoryId && subcategories.length > 0 && (
                  <FormField
                    control={form.control}
                    name="subcategoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-slate-700">
                          Subcategory
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger
                              className={`${fieldControlClass} h-auto w-full`}
                            >
                              <SelectValue placeholder="Select a subcategory" />
                            </SelectTrigger>
                          </FormControl>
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-slate-700">
                        Phone Number
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="053 146 7213"
                          className={fieldControlClass}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Use a phone number where our team can reach you if
                        needed.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <MapPin size={15} className="text-emerald-600" />
                        Business Address
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. McCarthy Hill, Accra"
                          className={fieldControlClass}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Provide the location where your business operates.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-slate-700">
                        Business Description
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={4}
                          placeholder="Tell us about your business, what you sell, and why you want to join the marketplace..."
                          className={fieldControlClass}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Give us enough information to understand what your
                        business offers.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.formState.errors.root && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                    <div className="flex gap-3">
                      <XCircle
                        size={18}
                        className="mt-0.5 shrink-0 text-red-500"
                      />
                      <p className="text-sm leading-5 text-red-700">
                        {form.formState.errors.root.message}
                      </p>
                    </div>
                  </div>
                )}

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

                <Button
                  type="submit"
                  variant="special"
                  disabled={isDisabled}
                  className="w-full"
                >
                  {form.formState.isSubmitting ? (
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
            </Form>
          </div>
        </div>
      </section>

      <div className="mt-5 flex items-start justify-center gap-2 px-3 text-center">
        <Users size={15} className="mt-0.5 shrink-0 text-slate-400" />
        <p className="text-xs leading-5 text-slate-400">
          Applications are reviewed individually. Approval gives you access to
          the Seller Center and product management tools.
        </p>
      </div>
    </>
  );
}
