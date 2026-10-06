"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  ShoppingBag,
  XCircle,
} from "lucide-react";

import { verifyMockPayment } from "@/features/payment/services/payment";
import { useCart } from "@/contexts/cart/cartContext";

export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshCart } = useCart();

  const [status, setStatus] = useState<"loading" | "success" | "failed">(
    "loading",
  );

  const [message, setMessage] = useState("Verifying your payment...");

  useEffect(() => {
    const reference = searchParams.get("reference");

    if (!reference) {
      setStatus("failed");
      setMessage("Payment reference was not provided.");
      return;
    }

    const verify = async () => {
      try {
        const result = await verifyMockPayment(reference);

        if (result.paid) {
          await refreshCart();

          setStatus("success");
          setMessage("Payment successful! Your order has been confirmed.");

          setTimeout(() => {
            router.replace("/orders");
          }, 1500);
        } else {
          setStatus("failed");
          setMessage("Payment was not completed.");
        }
      } catch (error: any) {
        console.error("Payment verification failed:", error);

        setStatus("failed");
        setMessage(
          error?.response?.data?.message || "We could not verify your payment.",
        );
      }
    };

    verify();
  }, [searchParams, router, refreshCart]);

  const reference = searchParams.get("reference");

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-lg items-center justify-center">
        <div className="w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          {/* Top accent */}
          <div
            className={`h-1.5 ${
              status === "success"
                ? "bg-emerald-600"
                : status === "failed"
                  ? "bg-red-500"
                  : "bg-slate-900"
            }`}
          />

          <div className="px-6 py-10 text-center sm:px-10 sm:py-12">
            {/* Loading */}
            {status === "loading" && (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-700" />
                </div>

                <div className="mt-7">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                    Payment processing
                  </p>

                  <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Verifying your payment
                  </h1>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                    Please wait while we securely confirm your payment and
                    update your order.
                  </p>
                </div>

                <div className="mx-auto mt-8 flex max-w-sm items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                    <CreditCard className="h-5 w-5 text-slate-600" />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      Please don&apos;t close this page
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      We&apos;re confirming your transaction.
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Success */}
            {status === "success" && (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 className="h-11 w-11 text-emerald-600" />
                </div>

                <div className="mt-7">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                    Payment confirmed
                  </p>

                  <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Payment successful
                  </h1>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                    {message}
                  </p>
                </div>

                {reference && (
                  <div className="mt-7 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Payment reference
                    </p>

                    <p className="mt-1 break-all font-mono text-xs text-slate-600">
                      {reference}
                    </p>
                  </div>
                )}

                <div className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-400">
                  <ShoppingBag className="h-4 w-4" />
                  <span>Redirecting you to your orders...</span>
                </div>

                <div className="mx-auto mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-full animate-pulse rounded-full bg-emerald-600" />
                </div>
              </>
            )}

            {/* Failed */}
            {status === "failed" && (
              <>
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
                  <XCircle className="h-11 w-11 text-red-500" />
                </div>

                <div className="mt-7">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">
                    Payment issue
                  </p>

                  <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                    Payment not completed
                  </h1>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                    {message}
                  </p>
                </div>

                {reference && (
                  <div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-center gap-2">
                      <Clock3 className="h-4 w-4 text-slate-400" />

                      <p className="text-xs font-semibold text-slate-500">
                        Reference:{" "}
                        <span className="font-mono text-slate-600">
                          {reference}
                        </span>
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={() => router.push("/orders")}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800 hover:shadow-md"
                  >
                    View My Orders
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push("/shop/products")}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
