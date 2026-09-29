"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyPayment } from "@/features/payment/services/payment";
export default function PaymentCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<
    "loading" | "success" | "failed"
  >("loading");
  const [message, setMessage] = useState(
    "Verifying your payment...",
  );
  useEffect(() => {
    const reference = searchParams.get("reference");
    if (!reference) {
      setStatus("failed");
      setMessage("Payment reference was not provided.");
      return;
    }
    let verified = false;
    const verify = async () => {
      if (verified) return;
      try {
        const result = await verifyPayment(reference);
        verified = true;
        if (result.status === "sucess") {
          setStatus("success");
          setMessage(
            "Payment successful! Your order has been confirmed.",
          );
          router.replace("/orders");
          return;
        }
        setStatus("failed");
        setMessage("Payment was not completed.");
      } catch (error: any) {
        verified = true;
        setStatus("failed");
        setMessage(
          error?.response?.data?.message ||
            "We could not verify your payment.",
        );
      }
    };
    verify();
  }, [searchParams, router]);
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        {status === "loading" && (
          <>
            <div className="mx-auto mb-6 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-black" />
            <h1 className="text-2xl font-semibold">
              Verifying payment
            </h1>
            <p className="mt-2 text-gray-500">
              Please wait while we confirm your payment.
            </p>
          </>
        )}
        {status === "success" && (
          <>
            <div className="mb-6 text-5xl">✓</div>
            <h1 className="text-2xl font-semibold">
              Payment successful
            </h1>
            <p className="mt-2 text-gray-500">
              {message}
            </p>
          </>
        )}
        {status === "failed" && (
          <>
            <div className="mb-6 text-5xl">×</div>
            <h1 className="text-2xl font-semibold">
              Payment not completed
            </h1>
            <p className="mt-2 text-gray-500">
              {message}
            </p>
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
