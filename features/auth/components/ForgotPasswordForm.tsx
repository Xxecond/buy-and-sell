"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { forgotPassword } from "@/features/auth/services/auth";
import { TriangleAlert, Mail } from "lucide-react";
import { maskEmail } from "@/features/auth/services/auth";

export default function ForgotPasswordForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const maskedEmail = maskEmail(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await forgotPassword(email.trim().toLowerCase());

      if (!response.success) {
        setError(response.message);
        return;
      }

      setSuccess(true);
    } catch (err: unknown) {
      setError(
        typeof err === "string"
          ? err
          : "Unable to process your request. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  if (success) {
    return (
      <div className="mt-10 w-5/6 space-y-5">
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
          <Mail className="text-emerald-600 shrink-0" size={20} />
          <div>
            <p className="text-emerald-600 text-xs">
              We've sent a password reset link to{" "}
              <strong>{maskedEmail}. </strong>
              Check your inbox and follow the instructions to reset your
              password.
            </p>
          </div>
        </div>
        <Button
          onClick={() => router.push("/auth/login")}
          variant="special"
          className="w-full"
        >
          Back to Login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col space-y-5 w-5/6">
      <p className="text-sm text-gray-600 text-center">
        Enter your email to receive a password reset link.
      </p>

      <label htmlFor="email" className="m-0">
        Email
      </label>

      <input
        id="email"
        type="email"
        autoComplete="email"
        placeholder="andrewsampadu9@gmail.com"
        value={email}
        onChange={(e) => setEmail(e.target.value.toLowerCase())}
        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        required
      />

      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-emerald-200 rounded-xl p-2">
          <TriangleAlert className="text-red-600 shrink-0" size={20} />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={loading}
        variant="special"
        className="w-full"
      >
        {loading ? "Sending..." : "Send Reset Link"}
      </Button>
    </form>
  );
}
