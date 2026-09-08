"use client";

import { useEffect, useState, useRef } from "react";
import { checkVerification } from "@/lib/auth";
import { useAuth } from "@/contexts/authContext";
import { useRouter } from "next/navigation";

export const Polling = () => {
  const { refreshUser } = useAuth();
  const router = useRouter();

  const [polling, setPolling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    intervalRef.current = null;
    timeoutRef.current = null;
  };

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, []);

  const startPolling = (verificationCheckId: string) => {
    if (!verificationCheckId) return;
    stopPolling();
    setError("");
    setMessage("");
    setPolling(true);

    intervalRef.current = setInterval(async () => {
      try {
        const result = await checkVerification(verificationCheckId);

        console.log("[poll]", result);

        if (result.verified) {
          stopPolling();
          setPolling(false);

          // The backend created the HttpOnly session cookie
          // during this verification check.
          await refreshUser();
          router.push("/");
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 2000);

    // Stop polling after 5 minutes.
    timeoutRef.current = setTimeout(() => {
      stopPolling();

      setPolling(false);
      setMessage("");

      setError("Link expired! Click resend email for a new verification link.");
    }, 300000);
  };

  return {
    startPolling,
    stopPolling,
    polling,
    error,
    message,
  };
};
