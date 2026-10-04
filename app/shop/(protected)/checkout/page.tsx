"use client";

import { useState } from "react";
import {
  CreditCard,
  Smartphone,
  MapPin,
  Building2,
  Package,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/cart/cartContext";
import { createOrder } from "@/features/order/services/order";
import { initializeMockPayment } from "@/features/payment/services/payment";
import { PaymentMethod } from "@/features/order/type";
import { getImageUrl } from "@/lib/imageUrl";

type Address = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  region: string;
};

const regions = [
  "Greater Accra",
  "Ashanti",
  "Ahafo",
  "Bono",
  "Bono East",
  "Central",
  "Eastern",
  "Northern",
  "North East",
  "Oti",
  "Savannah",
  "Upper East",
  "Upper West",
  "Volta",
  "Western",
  "Western North",
];

export default function CheckoutPage() {
  const { items, cartCount } = useCart();

  const router = useRouter();

  const [address, setAddress] = useState<Address>({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    region: "",
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(
    null,
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /*
   * These values are only for displaying
   * the current cart summary.
   *
   * The backend remains the source of truth
   * for product prices, stock, shipping and
   * the final order total.
   */
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  );

  const shipping = subtotal >= 200 ? 0 : 20;

  const estimatedTotal = subtotal + shipping;

  const updateAddress = (field: keyof Address, value: string) => {
    setAddress((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handlePlaceOrder = async () => {
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const requiredFields = [
      address.fullName,
      address.phone,
      address.address,
      address.city,
      address.region,
    ];

    if (requiredFields.some((field) => !field.trim())) {
      setError("Please complete all delivery information before continuing.");

      return;
    }

    if (!paymentMethod) {
      setError("Please select a payment method.");

      return;
    }

    setLoading(true);

    try {
      /*
       * We intentionally do NOT send:
       *
       * - cart items
       * - product prices
       * - total
       * - buyer ID
       *
       * The backend gets the authenticated
       * user's cart directly from the database.
       */
      const order = await createOrder({
        recipientName: address.fullName.trim(),

        phone: address.phone.trim(),

        address: address.address.trim(),

        city: address.city.trim(),

        region: address.region,

        paymentMethod,
      });

      /*
       * The order has now been created with
       * paymentStatus = PENDING.
       *
       * Now initialize the Paystack transaction.
       */
      const payment = await initializeMockPayment(order.id);

      /*
       * Send the buyer to Paystack.
       *
       * Paystack will handle the actual
       * payment process.
       */
      window.location.href = payment.authorizationUrl;
    } catch (err: unknown) {
      const error = err as {
        response?: {
          data?: {
            message?: string;
            error?: string;
          };
        };
      };

      setError(
        error.response?.data?.message ??
          error.response?.data?.error ??
          "We couldn't start your payment. Please try again.",
      );

      setLoading(false);
    }
  };

  /*
   * Empty cart
   */
  if (items.length === 0) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <Package size={36} className="text-gray-400" />
        </div>

        <h1 className="mb-2 text-2xl font-bold text-gray-800">
          Your cart is empty
        </h1>

        <p className="mb-6 max-w-sm text-sm text-gray-500">
          Add some products to your cart before proceeding to checkout.
        </p>

        <Link href="/shop/products">
          <Button variant="special">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 lg:px-20 lg:py-8">
      {/* Header */}

      <div className="mx-auto mb-8 max-w-7xl">
        <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
          <Link href="/shop/cart" className="hover:text-emerald-700">
            Cart
          </Link>

          <ChevronRight size={15} />

          <span className="font-medium text-gray-800">Checkout</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 lg:text-3xl">
          Checkout
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Complete your delivery details and review your order.
        </p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main */}

        <div className="space-y-6 lg:col-span-2">
          {/* Delivery Information */}

          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                <MapPin size={20} className="text-emerald-700" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Delivery Information
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Where should we deliver your order?
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Full Name */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={address.fullName}
                  onChange={(e) => updateAddress("fullName", e.target.value)}
                  placeholder="Enter recipient's full name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Phone */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={address.phone}
                  onChange={(e) => updateAddress("phone", e.target.value)}
                  placeholder="e.g. 024 123 4567"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Street Address */}

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Street Address
                </label>

                <input
                  type="text"
                  value={address.address}
                  onChange={(e) => updateAddress("address", e.target.value)}
                  placeholder="e.g. House No. 12, 10th Avenue"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Town / City */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Town / City
                </label>

                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => updateAddress("city", e.target.value)}
                  placeholder="e.g. McCarthy Hill"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* Region */}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Region
                </label>

                <select
                  value={address.region}
                  onChange={(e) => updateAddress("region", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Select your region</option>

                  {regions.map((region) => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Payment */}

          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                <CreditCard size={20} className="text-emerald-700" />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">Payment Method</h2>

                <p className="mt-1 text-sm text-gray-500">
                  Choose how you would like to pay.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Mobile Money */}

              <label
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                  paymentMethod === "MOBILE_MONEY"
                    ? "border-emerald-500 bg-emerald-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="mobile"
                  checked={paymentMethod === "MOBILE_MONEY"}
                  onChange={() => setPaymentMethod("MOBILE_MONEY")}
                  className="h-4 w-4 accent-emerald-700"
                />

                <Smartphone size={21} className="text-gray-600" />

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    Mobile Money
                  </p>

                  <p className="text-xs text-gray-500">
                    MTN MoMo, Telecel Cash and AirtelTigo
                  </p>
                </div>
              </label>

              {/* Card */}

              <label
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                  paymentMethod === "CARD"
                    ? "border-emerald-500 bg-emerald-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "CARD"}
                  onChange={() => setPaymentMethod("CARD")}
                  className="h-4 w-4 accent-emerald-700"
                />

                <CreditCard size={21} className="text-gray-600" />

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">Card</p>

                  <p className="text-xs text-gray-500">Visa and Mastercard</p>
                </div>
              </label>

              {/* Bank Transfer */}

              <label
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                  paymentMethod === "BANK_TRANSFER"
                    ? "border-emerald-500 bg-emerald-50/50"
                    : "border-gray-200 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="transfer"
                  checked={paymentMethod === "BANK_TRANSFER"}
                  onChange={() => setPaymentMethod("BANK_TRANSFER")}
                  className="h-4 w-4 accent-emerald-700"
                />

                <Building2 size={21} className="text-gray-600" />

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    Bank Transfer
                  </p>

                  <p className="text-xs text-gray-500">
                    Pay directly from your bank
                  </p>
                </div>
              </label>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-gray-50 p-3">
              <ShieldCheck
                size={17}
                className="mt-0.5 shrink-0 text-emerald-700"
              />

              <p className="text-xs leading-5 text-gray-500">
                Secure payment processing is handled securely through Paystack.
              </p>
            </div>
          </section>
        </div>

        {/* Order Summary */}

        <aside className="lg:sticky lg:top-6 lg:h-fit">
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-gray-900">Order Summary</h2>

                <p className="mt-1 text-xs text-gray-500">
                  {cartCount} {cartCount === 1 ? "item" : "items"}
                </p>
              </div>

              <Link
                href="/shop/cart"
                className="text-sm font-medium text-emerald-700 hover:underline"
              >
                Edit Cart
              </Link>
            </div>

            {/* Items */}

            <div className="mb-5 max-h-72 space-y-4 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gray-100">
                    {item.product.imageUrl ? (
                      <img
                        src={getImageUrl(item.product.imageUrl)}
                        alt={item.product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package size={20} className="text-gray-400" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {item.product.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-gray-800">
                    ₵
                    {(
                      Number(item.product.price) * item.quantity
                    ).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            {/* Totals */}

            <div className="space-y-3 border-t border-gray-100 pt-5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>

                <span className="font-medium text-gray-800">
                  ₵{subtotal.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery</span>

                <span
                  className={`font-medium ${
                    shipping === 0 ? "text-emerald-600" : "text-gray-800"
                  }`}
                >
                  {shipping === 0 ? "Free" : `₵${shipping.toLocaleString()}`}
                </span>
              </div>
            </div>

            {/* Total */}

            <div className="my-5 border-t border-gray-100 pt-5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">Total</span>

                <span className="text-xl font-bold text-gray-900">
                  ₵{estimatedTotal.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Error */}

            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3">
                <p className="text-sm leading-5 text-red-600">{error}</p>
              </div>
            )}

            {/* Payment button */}

            <Button
              onClick={handlePlaceOrder}
              disabled={loading}
              size="lg"
              variant="special"
              className="w-full"
            >
              {loading ? "Preparing Payment..." : "Continue to Payment"}
            </Button>

            <Link
              href="/shop/cart"
              className="mt-3 block text-center text-sm font-medium text-gray-500 hover:text-gray-800"
            >
              Return to Cart
            </Link>

            <div className="mt-5 flex items-start gap-2 border-t border-gray-100 pt-4">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-emerald-700"
              />

              <p className="text-xs leading-5 text-gray-400">
                Your order information is securely submitted to our platform.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
