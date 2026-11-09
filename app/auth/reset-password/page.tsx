"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeftSquareIcon } from "lucide-react";
import { verifyPasswordResetToken } from "@/features/auth/services/auth";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";
import { Button } from "@/components/ui";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [tokenLoading, setTokenLoading] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const resetToken = new URLSearchParams(window.location.search).get("token");

    if (!resetToken) {
      setError("Password reset token is missing.");
      setTokenLoading(false);
      return;
    }

    setToken(resetToken);

    const verifyToken = async () => {
      try {
        await verifyPasswordResetToken(resetToken);
        setTokenValid(true);
      } catch (err: unknown) {
        setError(
          typeof err === "string"
            ? err
            : "This password reset link is invalid or expired.",
        );
      } finally {
        setTokenLoading(false);
      }
    };

    verifyToken();
  }, []);

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-sm border p-6 md:p-8">
        <header className="flex items-center justify-center w-full relative min-h-[40px]">
          <Link href="/auth/login">
            <ArrowLeftSquareIcon className="absolute left-1 top-2 w-6 h-6 md:w-8 md:h-8 " />
          </Link>
          <h1 className=" font-semibold text-lg md:text-xl max-[350px]:text-sm ">
            RESET PASSWORD
          </h1>
        </header>

        <p className="text-sm text-gray-500 mt-2 mb-6">
          Create a new password for your account.
        </p>

        {tokenLoading ? (
          <p className="text-sm text-gray-500">Verifying your reset link...</p>
        ) : !tokenValid ? (
          <div className="space-y-5">
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
              {error}
            </p>

            <Link href="/auth/forgot-password" className="block">
              <Button variant="special">Request New Reset Link</Button>
            </Link>
          </div>
        ) : (
          <ResetPasswordForm token={token} />
        )}
      </div>
    </main>
  );
}
