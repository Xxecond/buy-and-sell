"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyMockPayment } from "@/features/payment/services/payment";
import { useCart } from "@/contexts/cart/cartContext";

export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {refreshCart} = useCart();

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
  }, [searchParams, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        {status === "loading" && (
          <>
            <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

            <h1 className="text-2xl font-semibold">Verifying payment</h1>

            <p className="mt-2 text-gray-500">
              Please wait while we confirm your payment.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="text-5xl mb-6">✓</div>

            <h1 className="text-2xl font-semibold">Payment successful</h1>

            <p className="mt-2 text-gray-500">{message}</p>

            <p className="mt-4 text-sm text-gray-400">
              Redirecting to your orders...
            </p>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="text-5xl mb-6">×</div>

            <h1 className="text-2xl font-semibold">Payment not completed</h1>

            <p className="mt-2 text-gray-500">{message}</p>

            <button
              onClick={() => router.push("/orders")}
              className="mt-6 rounded-lg bg-black px-5 py-3 text-white"
            >
              View my orders
            </button>
          </>
        )}
      </div>
    </main>
  );
}
