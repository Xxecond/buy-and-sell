"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Loader2,
  LockKeyhole,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
  Building2,
  Plus,
  Home,
  Briefcase,
} from "lucide-react";

import { useCart } from "@/contexts/cart/cartContext";
import { useAuth } from "@/contexts/auth/authContext";

import { getImageUrl } from "@/lib/imageUrl";
import { queryKeys } from "@/lib/react-query/queryKeys";

import {
  createProfileAddress,
  getProfileAddresses,
  type ProfileAddress,
} from "@/features/profile/services/profile";

import { initializeMockPayment } from "@/features/payment/services/payment";
import { createOrder } from "@/features/order/services/order";
import {
  checkoutSchema,
  type CheckoutValues,
} from "@/features/order/schemas/schema";

import { Button } from "@/components/ui/button";
import type { PaymentMethod } from "@/features/order/types";

import PageHeaderCard from "@/components/cards/HeroCard";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const FREE_SHIPPING_THRESHOLD = 200;
const SHIPPING_FEE = 20;

const paymentOptions: {
  value: PaymentMethod;
  label: string;
  description: string;
  icon: typeof Wallet;
  disabled: boolean;
}[] = [
  {
    value: "MOBILE_MONEY",
    label: "Mobile Money",
    description: "Available for testing using mock payments.",
    icon: Wallet,
    disabled: false,
  },
  {
    value: "CARD",
    label: "Debit or Credit Card",
    description: "Coming soon. Card payments are not available yet.",
    icon: CreditCard,
    disabled: true,
  },
  {
    value: "BANK_TRANSFER",
    label: "Bank Transfer",
    description: "Coming soon. Bank transfer is not available yet.",
    icon: Building2,
    disabled: true,
  },
  {
    value: "CASH_ON_DELIVERY",
    label: "Cash On Delivery",
    description: "Pay when your order is delivered.",
    icon: Wallet,
    disabled: false,
  },
];

const defaultCheckoutValues: CheckoutValues = {
  selectedAddressId: null,
  saveAddress: false,
  label: "Home",
  recipientName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "Ghana",
  paymentMethod: "MOBILE_MONEY",
};

export default function CheckoutPage() {
  const { items, cartCount, loading, clear } = useCart();
  const { user, loading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  const [processing, setProcessing] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: defaultCheckoutValues,
  });

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    setError,
    clearErrors,
    formState: { isSubmitting },
  } = form;

  const selectedAddressId = watch("selectedAddressId");

  // ============================================================
  // SAVED ADDRESSES
  // ============================================================

  const {
    data: savedAddresses = [],
    isLoading: addressesLoading,
    isError: addressesError,
  } = useQuery({
    queryKey: queryKeys.profile.addresses,
    queryFn: getProfileAddresses,
    enabled: !!user && !authLoading,
    staleTime: 5 * 60 * 1000,
  });

  const selectedAddress: ProfileAddress | undefined =
    typeof selectedAddressId === "number"
      ? savedAddresses.find((address) => address.id === selectedAddressId)
      : undefined;

  // Automatically select the default address once loaded.
  useEffect(() => {
    if (selectedAddressId !== null) return;
    if (user && !authLoading && addressesLoading) return;

    const defaultAddress =
      savedAddresses.find((address) => address.isDefault) ?? savedAddresses[0];

    setValue("selectedAddressId", defaultAddress?.id ?? "new");
  }, [
    savedAddresses,
    selectedAddressId,
    user,
    authLoading,
    addressesLoading,
    setValue,
  ]);

  // Populate delivery fields when a saved address is selected.
  useEffect(() => {
    if (!selectedAddress) return;

    setValue("label", selectedAddress.label || "Home");
    setValue("recipientName", selectedAddress.recipientName);
    setValue("phone", selectedAddress.phone);
    setValue("addressLine1", selectedAddress.addressLine1);
    setValue("addressLine2", selectedAddress.addressLine2 || "");
    setValue("city", selectedAddress.city);
    setValue("region", selectedAddress.region);
    setValue("postalCode", selectedAddress.postalCode || "");
    setValue("country", selectedAddress.country || "Ghana");
    setValue("saveAddress", false);
  }, [selectedAddress, setValue]);

  // ============================================================
  // ORDER TOTALS
  // ============================================================

  const subtotal = items.reduce(
    (total, item) => total + Number(item.product.price) * item.quantity,
    0,
  );

  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  const total = subtotal + shipping;

  const hasUnavailableItems = items.some(
    (item) =>
      !item.product.available ||
      item.product.stock <= 0 ||
      item.quantity > item.product.stock,
  );

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal,
  );

  const shippingProgress = Math.min(
    100,
    (subtotal / FREE_SHIPPING_THRESHOLD) * 100,
  );

  // ============================================================
  // HELPERS
  // ============================================================

  const selectNewAddress = () => {
    reset({
      ...defaultCheckoutValues,
      selectedAddressId: "new",
      saveAddress: false,
      paymentMethod: form.getValues("paymentMethod"),
    });
    setSubmitError("");
  };

  const formatPrice = (price: number) =>
    `GH₵ ${price.toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatAddress = (address: ProfileAddress) =>
    [address.addressLine1, address.addressLine2, address.city, address.region]
      .filter(Boolean)
      .join(", ");

  // ============================================================
  // CHECKOUT
  // ============================================================

  const onSubmit = async (values: CheckoutValues) => {
    setSubmitError("");

    if (processing || isSubmitting) return;

    if (items.length === 0) {
      setSubmitError("Your cart is empty. Add products before checking out.");
      return;
    }

    if (hasUnavailableItems) {
      setSubmitError(
        "Some products are unavailable or exceed the available stock. Please update your cart.",
      );
      return;
    }

    const selectedPaymentOption = paymentOptions.find(
      (option) => option.value === values.paymentMethod,
    );

    if (!selectedPaymentOption || selectedPaymentOption.disabled) {
      setError("paymentMethod", {
        message: "This payment method is not available yet.",
      });
      return;
    }

    if (
      values.paymentMethod !== "MOBILE_MONEY" &&
      values.paymentMethod !== "CASH_ON_DELIVERY"
    ) {
      setError("paymentMethod", {
        message:
          "Only Mobile Money and Cash on Delivery are available at the moment.",
      });
      return;
    }

    setProcessing(true);

    try {
      if (values.selectedAddressId === "new" && values.saveAddress && user) {
        await createProfileAddress({
          label: values.label.trim() || "Home",
          recipientName: values.recipientName,
          phone: values.phone,
          addressLine1: values.addressLine1,
          addressLine2: values.addressLine2 || null,
          city: values.city,
          region: values.region,
          postalCode: values.postalCode || null,
          country: values.country || "Ghana",
          isDefault: savedAddresses.length === 0,
        });

        await queryClient.invalidateQueries({
          queryKey: queryKeys.profile.addresses,
        });
      }

      const order = await createOrder({
        recipientName: values.recipientName,
        phone: values.phone,
        address: [values.addressLine1, values.addressLine2]
          .filter(Boolean)
          .join(", "),
        city: values.city,
        region: values.region,
        paymentMethod: values.paymentMethod,
      });

      if (values.paymentMethod === "CASH_ON_DELIVERY") {
        await clear();
        window.location.href = `/shop/orders/${order.id}`;
        return;
      }

      const payment = await initializeMockPayment(order.id);

      if (!payment.authorizationUrl) {
        throw new Error("Payment authorization URL was not returned.");
      }

      window.location.href = payment.authorizationUrl;
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "We couldn't process your order. Please try again.";

      setSubmitError(message);
      setProcessing(false);
    }
  };

  // ============================================================
  // LOADING STATE
  // ============================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 h-5 w-40 animate-pulse rounded bg-slate-200" />

          <div className="mb-8 space-y-3">
            <div className="h-9 w-64 animate-pulse rounded-lg bg-slate-200" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200" />
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-64 animate-pulse rounded-3xl border border-slate-100 bg-white"
                />
              ))}
            </div>

            <div className="h-96 animate-pulse rounded-3xl border border-slate-100 bg-white" />
          </div>
        </div>
      </main>
    );
  }

  // ============================================================
  // EMPTY CART
  // ============================================================

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-3xl border border-slate-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
            <ShoppingBag className="h-9 w-9 text-emerald-700" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your cart is empty
          </h1>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
            Add some products to your cart before proceeding to checkout.
          </p>

          <Button
            asChild
            className="mt-8 h-12 rounded-xl bg-emerald-700 px-6 font-semibold text-white hover:bg-emerald-800"
          >
            <Link href="/shop/products">
              Explore products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </main>
    );
  }

  // ============================================================
  // CHECKOUT PAGE
  // ============================================================

  const isBusy = processing || isSubmitting;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-2 text-sm sm:mb-8"
        >
          <Link
            href="/shop/products"
            className="text-slate-500 transition hover:text-emerald-700"
          >
            Shop
          </Link>

          <ChevronRight className="h-4 w-4 text-slate-300" />

          <Link
            href="/shop/cart"
            className="text-slate-500 transition hover:text-emerald-700"
          >
            Cart
          </Link>

          <ChevronRight className="h-4 w-4 text-slate-300" />

          <span className="font-semibold text-emerald-700">Checkout</span>
        </nav>

        <PageHeaderCard
          eyebrow="Secure checkout"
          title="Complete your order"
          description="Provide your delivery details, select your preferred payment method, and review your order."
          icon={<LockKeyhole size={25} />}
          count={cartCount}
          countLabel="item"
          gradient="from-emerald-50 via-white to-teal-50"
          iconBackground="bg-emerald-100"
          iconColor="text-emerald-700"
          className="rounded-3xl p-6 sm:p-8 lg:p-10"
        >
          <div className="rounded-2xl bg-white/80 px-5 py-3 shadow-sm backdrop-blur-sm">
            <p className="mt-0.5 text-xl font-black text-slate-900">
              {cartCount}{" "}
              <span className="text-sm font-semibold text-slate-500">
                {cartCount === 1 ? "item" : "items"}
              </span>
            </p>
          </div>
        </PageHeaderCard>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
              {/* Left column */}
              <div className="space-y-6">
                {/* Delivery information */}
                <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                  <div className="mb-6 flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
                      <MapPin className="h-5 w-5 text-emerald-700" />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Delivery information
                      </h2>

                      <p className="mt-1 text-sm leading-5 text-slate-500">
                        Choose where you want your order delivered.
                      </p>
                    </div>
                  </div>

                  {/* Saved addresses */}
                  {user && (
                    <div className="mb-7">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-bold text-slate-800">
                          Your saved addresses
                        </h3>

                        <Link
                          href="/dashboard/addresses"
                          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                          Manage addresses
                        </Link>
                      </div>

                      {addressesLoading ? (
                        <div className="space-y-3">
                          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {savedAddresses.map((address) => {
                            const selected = selectedAddressId === address.id;
                            const AddressIcon =
                              address.label.toLowerCase() === "work"
                                ? Briefcase
                                : Home;

                            return (
                              <label
                                key={address.id}
                                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                                  selected
                                    ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600"
                                    : "border-slate-200 hover:border-emerald-300"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="savedAddress"
                                  checked={selected}
                                  onChange={() =>
                                    setValue("selectedAddressId", address.id)
                                  }
                                  className="mt-1 h-4 w-4 accent-emerald-700"
                                />

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white">
                                  <AddressIcon className="h-5 w-5 text-emerald-700" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-bold text-slate-900">
                                      {address.label}
                                    </p>

                                    {address.isDefault && (
                                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                        Default
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-1 text-sm font-medium text-slate-700">
                                    {address.recipientName}
                                  </p>

                                  <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                                    {formatAddress(address)}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-500">
                                    {address.phone}
                                  </p>
                                </div>

                                {selected && (
                                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                                )}
                              </label>
                            );
                          })}

                          {/* Add new address option */}
                          <button
                            type="button"
                            onClick={selectNewAddress}
                            className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
                              selectedAddressId === "new"
                                ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600"
                                : "border-dashed border-slate-300 hover:border-emerald-400 hover:bg-emerald-50/30"
                            }`}
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
                              <Plus className="h-5 w-5 text-emerald-700" />
                            </div>

                            <div className="flex-1">
                              <p className="text-sm font-bold text-slate-900">
                                Deliver to a new address
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Enter different delivery details.
                              </p>
                            </div>

                            {selectedAddressId === "new" && (
                              <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                            )}
                          </button>
                        </div>
                      )}

                      {addressesError && (
                        <p className="mt-3 text-xs text-amber-700">
                          We couldn&apos;t load your saved addresses. You can
                          still enter a new delivery address below.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Selected saved address */}
                  {selectedAddress && (
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                        <CheckCircle2 className="h-4 w-4" />
                        Delivery address selected
                      </div>

                      <p className="mt-3 text-sm font-bold text-slate-900">
                        {selectedAddress.recipientName}
                      </p>

                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {formatAddress(selectedAddress)}
                      </p>

                      <p className="mt-1 text-sm text-slate-600">
                        {selectedAddress.phone}
                      </p>

                      <p className="mt-3 text-xs text-slate-500">
                        To change these details, select another address or
                        manage your saved addresses.
                      </p>
                    </div>
                  )}

                  {/* New address form */}
                  {selectedAddressId === "new" && (
                    <div>
                      <div className="mb-5">
                        <h3 className="text-sm font-bold text-slate-800">
                          New delivery address
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          Enter the details for this delivery.
                        </p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <FormField
                          control={control}
                          name="label"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>Address label</FormLabel>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Select address label" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Home">Home</SelectItem>
                                  <SelectItem value="Work">Work</SelectItem>
                                  <SelectItem value="Other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="recipientName"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>Full name</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  autoComplete="name"
                                  placeholder="Andrews Ampadu"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>Phone number</FormLabel>
                              <FormControl>
                                <Input
                                  type="tel"
                                  inputMode="tel"
                                  autoComplete="tel"
                                  placeholder="053 146 7213"
                                  {...field}
                                />
                              </FormControl>
                              <FormDescription>
                                Use a number the delivery person can reach you
                                on.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="addressLine1"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>Street address</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  autoComplete="street-address"
                                  placeholder="House number, street name, or landmark"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="addressLine2"
                          render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                              <FormLabel>
                                Additional address details
                                <span className="ml-1 font-normal text-slate-400">
                                  (Optional)
                                </span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="Apartment, floor, or nearby landmark"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City or town</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  autoComplete="address-level2"
                                  placeholder="e.g. Mallam"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="region"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Region</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  autoComplete="address-level1"
                                  placeholder="e.g. Greater Accra"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="postalCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Postal code
                                <span className="ml-1 font-normal text-slate-400">
                                  (Optional)
                                </span>
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="Postal code"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={control}
                          name="country"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Country</FormLabel>
                              <FormControl>
                                <Input
                                  type="text"
                                  placeholder="Ghana"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {/* Save address option */}
                        {user && (
                          <FormField
                            control={control}
                            name="saveAddress"
                            render={({ field }) => (
                              <FormItem className="sm:col-span-2">
                                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300">
                                  <FormControl>
                                    <input
                                      type="checkbox"
                                      checked={field.value}
                                      onChange={(event) =>
                                        field.onChange(event.target.checked)
                                      }
                                      className="mt-1 h-4 w-4 accent-emerald-700"
                                    />
                                  </FormControl>

                                  <div>
                                    <p className="text-sm font-semibold text-slate-800">
                                      Save this address to my address book
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-slate-500">
                                      Use this address for future orders.
                                    </p>
                                  </div>
                                </label>
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </section>

                {/* Payment method */}
                <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                  <div className="mb-6 flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
                      <CreditCard className="h-5 w-5 text-emerald-700" />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Payment method
                      </h2>

                      <p className="mt-1 text-sm leading-5 text-slate-500">
                        Choose how you want to pay for your order.
                      </p>
                    </div>
                  </div>

                  <FormField
                    control={control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <div className="space-y-3">
                          {paymentOptions.map((option) => {
                            const Icon = option.icon;
                            const selected = field.value === option.value;

                            return (
                              <label
                                key={option.value}
                                className={`flex items-start gap-4 rounded-2xl border p-4 transition ${
                                  option.disabled
                                    ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60"
                                    : `cursor-pointer ${
                                        selected
                                          ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600"
                                          : "border-slate-200 hover:border-emerald-300"
                                      }`
                                }`}
                              >
                                <FormControl>
                                  <input
                                    type="radio"
                                    name={field.name}
                                    value={option.value}
                                    checked={selected}
                                    disabled={option.disabled}
                                    onChange={() => {
                                      field.onChange(option.value);
                                      clearErrors("paymentMethod");
                                      setSubmitError("");
                                    }}
                                    className="mt-1 h-4 w-4 accent-emerald-700 disabled:cursor-not-allowed"
                                  />
                                </FormControl>

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                                  <Icon className="h-5 w-5 text-emerald-700" />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-slate-900">
                                    {option.label}
                                  </p>

                                  <p className="mt-1 text-sm leading-5 text-slate-500">
                                    {option.description}
                                  </p>
                                </div>

                                {selected && (
                                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                                )}
                              </label>
                            );
                          })}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <p className="mt-4 text-xs leading-5 text-amber-700">
                    Mock payments are for development and testing only. No real
                    money is transferred.
                  </p>
                </section>

                {/* Order items */}
                <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                  <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-50">
                        <Package className="h-5 w-5 text-emerald-700" />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          Order items
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          Review the products in your order.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {items.map((item) => {
                      const product = item.product;
                      const imageUrl = getImageUrl(product.imageUrl);
                      const lineTotal = Number(product.price) * item.quantity;

                      return (
                        <div
                          key={product.id}
                          className="flex gap-4 py-5 first:pt-0 last:pb-0"
                        >
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 sm:h-24 sm:w-24">
                            {imageUrl ? (
                              <Image
                                src={imageUrl}
                                alt={product.title}
                                fill
                                sizes="(max-width: 640px) 80px, 96px"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <ShoppingBag className="h-7 w-7 text-slate-300" />
                              </div>
                            )}
                          </div>

                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                              <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 sm:text-base">
                                {product.title}
                              </h3>

                              <p className="mt-2 text-sm text-slate-500">
                                Quantity: {item.quantity}
                              </p>

                              {!product.available ||
                              product.stock <= 0 ||
                              item.quantity > product.stock ? (
                                <p className="mt-1 text-xs font-medium text-red-600">
                                  {product.stock <= 0
                                    ? "Out of stock"
                                    : !product.available
                                      ? "Currently unavailable"
                                      : `Only ${product.stock} available`}
                                </p>
                              ) : null}
                            </div>

                            <p className="shrink-0 text-sm font-bold text-slate-900 sm:text-right">
                              {formatPrice(lineTotal)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Right column */}
              <aside className="space-y-6 lg:sticky lg:top-6">
                <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
                    <h2 className="text-lg font-bold text-slate-900">
                      Order summary
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      A breakdown of your purchase.
                    </p>
                  </div>

                  <div className="space-y-4 px-5 py-6 sm:px-6">
                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-slate-500">
                        Subtotal ({cartCount}{" "}
                        {cartCount === 1 ? "item" : "items"})
                      </span>

                      <span className="font-semibold text-slate-900">
                        {formatPrice(subtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 text-sm">
                      <span className="text-slate-500">Delivery fee</span>

                      <span
                        className={`font-semibold ${
                          shipping === 0 ? "text-emerald-700" : "text-slate-900"
                        }`}
                      >
                        {shipping === 0 ? "FREE" : formatPrice(shipping)}
                      </span>
                    </div>

                    <div className="border-t border-dashed border-slate-200 pt-4">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-slate-900">
                          Total
                        </span>

                        <span className="text-2xl font-bold tracking-tight text-slate-900">
                          {formatPrice(total)}
                        </span>
                      </div>

                      <p className="mt-2 text-right text-xs text-slate-400">
                        Final amount is subject to server-side validation.
                      </p>
                    </div>
                  </div>

                  {/* Free shipping progress */}
                  <div className="mx-5 mb-5 rounded-2xl bg-emerald-50 p-4 sm:mx-6">
                    {shipping === 0 ? (
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white">
                          <Truck className="h-4 w-4 text-emerald-700" />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-emerald-900">
                            You&apos;ve unlocked free delivery!
                          </p>

                          <p className="mt-1 text-xs leading-5 text-emerald-800/80">
                            Your order qualifies for free shipping.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-semibold leading-5 text-emerald-900">
                          Spend {formatPrice(remainingForFreeShipping)} more for
                          free delivery.
                        </p>

                        <div
                          className="mt-3 h-2 overflow-hidden rounded-full bg-emerald-200"
                          role="progressbar"
                          aria-label="Progress toward free delivery"
                          aria-valuenow={Math.round(shippingProgress)}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="h-full rounded-full bg-emerald-700 transition-all duration-300"
                            style={{ width: `${shippingProgress}%` }}
                          />
                        </div>

                        <p className="mt-2 text-xs text-emerald-800/80">
                          Free delivery on orders of GH₵ 200 or more.
                        </p>
                      </>
                    )}
                  </div>

                  {/* Error message */}
                  {submitError && (
                    <div
                      role="alert"
                      className="mx-5 mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700 sm:mx-6"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="px-5 pb-6 sm:px-6">
                    <Button
                      type="submit"
                      variant="special"
                      disabled={
                        isBusy ||
                        hasUnavailableItems ||
                        (user !== null &&
                          addressesLoading &&
                          selectedAddressId === null)
                      }
                      className="w-full shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing order...
                        </>
                      ) : (
                        <>
                          Place order
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>

                    <div className="mt-4 flex justify-center">
                      <Button asChild variant="outline">
                        <Link href="/shop/cart">
                          <ArrowLeft className="mr-2 h-4 w-4" />
                          Return to cart
                        </Link>
                      </Button>
                    </div>

                    <div className="mt-6 flex items-start justify-center gap-2 border-t border-slate-100 pt-5 text-center">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />

                      <p className="text-xs leading-5 text-slate-500">
                        Your order will be validated before payment is
                        completed.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Delivery reassurance */}
                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50">
                      <Truck className="h-5 w-5 text-slate-600" />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Delivery made simple
                      </p>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Double-check your address and phone number so your order
                        can reach you without unnecessary delays.
                      </p>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </form>
        </Form>
      </div>
    </main>
  );
}
