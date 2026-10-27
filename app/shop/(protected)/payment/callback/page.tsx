"use client";
import { useEffect, useRef, useState } from "react";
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
import { useNotifications } from "@/contexts/notification/notificationContext";
type PaymentStatus = "loading" | "success" | "failed";
type VerificationResult = {
  paid: boolean;
  payment?: unknown;
  status?: string;
};
type VerificationOutcome =
  | {
      success: true;
      result: VerificationResult;
    }
  | {
      success: false;
      message: string;
    };
const VERIFICATION_TIMEOUT_MS = 20_000;
const REDIRECT_DELAY_MS = 1_500;
function getErrorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null) {
    return "We could not verify your payment. Please check your orders.";
  }
  const paymentError = error as {
    response?: {
      data?: {
        message?: string;
      };
    };
    code?: string;
    message?: string;
  };
  const serverMessage = paymentError.response?.data?.message;
  if (serverMessage) {
    return serverMessage;
  }
  if (
    paymentError.code === "ECONNABORTED" ||
    paymentError.code === "ETIMEDOUT"
  ) {
    return "Payment verification timed out. Please check your orders.";
  }
  return (
    paymentError.message ||
    "We could not verify your payment. Please check your orders."
  );
}
function verifyWithTimeout(reference: string): Promise<VerificationOutcome> {
  return new Promise((resolve) => {
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) {
        return;
      }
      settled = true;
      resolve({
        success: false,
        message:
          "Payment verification took too long. Please check your orders before trying again.",
      });
    }, VERIFICATION_TIMEOUT_MS);
    verifyMockPayment(reference)
      .then((result) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timeout);
        resolve({
          success: true,
          result: result as VerificationResult,
        });
      })
      .catch((error: unknown) => {
        if (settled) {
          return;
        }
        settled = true;
        clearTimeout(timeout);
        console.error("Payment verification failed:", error);
        resolve({
          success: false,
          message: getErrorMessage(error),
        });
      });
  });
}
export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference");
  const { refreshCart } = useCart();
  const { refreshNotifications } = useNotifications();
  const [status, setStatus] = useState<PaymentStatus>("loading");
  const [message, setMessage] = useState("Verifying your payment...");
  // Reuse the same verification request for the same reference.
  const verificationRef = useRef<{
    reference: string;
    promise: Promise<VerificationOutcome>;
  } | null>(null);
  // Keep the latest cart refresh function without restarting verification.
  const refreshCartRef = useRef(refreshCart);
  useEffect(() => {
    refreshCartRef.current = refreshCart;
  }, [refreshCart]);
  // Avoid refreshing the cart more than once per reference.
  const refreshedReferencesRef = useRef(new Set<string>());
  useEffect(() => {
    let active = true;
    let redirectTimer: ReturnType<typeof setTimeout> | undefined;
    if (!reference) {
      setStatus("failed");
      setMessage("Payment reference was not provided.");
      return () => {
        active = false;
      };
    }
    setStatus("loading");
    setMessage("Verifying your payment...");
    // Start verification once per reference while this component is mounted.
    if (verificationRef.current?.reference !== reference) {
      verificationRef.current = {
        reference,
        promise: verifyWithTimeout(reference),
      };
    }
    const verificationPromise = verificationRef.current.promise;
    void verificationPromise.then(async (outcome) => {
      if (!active) {
        return;
      }
      if (!outcome.success) {
        setStatus("failed");
        setMessage(outcome.message);
        return;
      }
      if (!outcome.result.paid) {
        setStatus("failed");
        setMessage(
          "Your payment has not been confirmed. Please check your orders.",
        );
        return;
      }
      // Payment is confirmed. Update the UI immediately.
      setStatus("success");
      setMessage("Payment successful! Your order has been confirmed.");
      // Redirect independently of cart refresh.
      redirectTimer = setTimeout(() => {
        router.replace("/shop/orders");
      }, REDIRECT_DELAY_MS);
      // Refresh the cart in the background.
      if (!refreshedReferencesRef.current.has(reference)) {
        refreshedReferencesRef.current.add(reference);
        await Promise.allSettled([
          refreshCartRef.current(),
          refreshNotifications(),
        ]);
      }
      // Trigger a notification refresh immediately.
      void refreshNotifications().catch((error: unknown) => {
        console.error("Could not refresh notifications:", error);
      });
    });
    return () => {
      active = false;
      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [reference, router]);
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-lg items-center justify-center">
        <div className="w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          {/* Status bar */}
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
            {/* Loading state */}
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
                    Please wait while we confirm your payment and update your
                    order.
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
            {/* Success state */}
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
            {/* Failure state */}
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
                    Payment verification needs attention
                  </h1>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                    {message}
                  </p>
                </div>
                {reference && (
                  <div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-center gap-2">
                      <Clock3 className="h-4 w-4 shrink-0 text-slate-400" />
                      <p className="text-xs font-semibold text-slate-500">
                        Reference:{" "}
                        <span className="break-all font-mono text-slate-600">
                          {reference}
                        </span>
                      </p>
                    </div>
                  </div>
                )}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={() => router.push("/shop/orders")}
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
