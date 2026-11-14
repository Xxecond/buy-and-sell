"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import {
  EyeIcon,
  EyeOffIcon,
  Mail,
  TriangleAlert,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth/authContext";
import { Polling } from "../hooks/pollingSession";
import Spinner from "@/components/ui/Spinner";

export default function SignupForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const { signup, loading } = useAuth();
  const { startPolling, polling } = Polling();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (isSubmitting || polling) return;

    setIsSubmitting(true);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const response = await signup(name, email, password);
      setMessage(
        response.message || "An email has been sent! click to verify account.",
      );
      setName("");
      setPassword("");
      setConfirmPassword("");
      startPolling(response.data.verificationCheckId);
    } catch (err: unknown) {
      setError(typeof err === "string" ? err : "Signup failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-5/6 max-[350px]:w-[78%] flex flex-col space-y-5 overflow-y-auto"
    >
      <label htmlFor="name" className="m-0">
        Name
      </label>
      <input
        id="name"
        type="text"
        value={name}
        placeholder="Andrews Ampadu"
        onChange={(e) => setName(e.target.value)}
        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        required
        disabled={polling}
      />

      <label htmlFor="email" className="m-0">
        Email
      </label>
      <input
        id="email"
        type="email"
        placeholder="andrewsampadu9@gmail.com"
        value={email}
        autoComplete="email"
        onChange={(e) => setEmail(e.target.value.toLowerCase())}
        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        required
        disabled={polling}
      />

      <label htmlFor="password" className="m-0">
        Password
      </label>
      <div aria-label="pd-section-1" className="relative">
        <input
          id="password"
          autoComplete="new-password"
          type={showPassword ? "text" : "password"}
          placeholder="•••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          required
          disabled={polling}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-black absolute translate-x-1/2 right-10 top-1/2 -translate-y-1/2"
        >
          {showPassword ? (
            <EyeIcon className="w-6 h-6 md:w-8 md:h-8" />
          ) : (
            <EyeOffIcon className="w-6 h-6 md:w-8 md:h-8" />
          )}
        </button>
      </div>

      <div>
        <label htmlFor="password" className="m-0">
          Confirm Password
        </label>
        <div aria-label="pd-section-2" className="relative">
          <input
            id="password"
            autoComplete="new-password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
            required
            disabled={polling}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-black absolute translate-x-1/2 right-10 top-1/2 -translate-y-1/2"
          >
            {showPassword ? (
              <EyeIcon className="w-6 h-6 md:w-8 md:h-8" />
            ) : (
              <EyeOffIcon className="w-6 h-6 md:w-8 md:h-8" />
            )}
          </button>
        </div>
      </div>

      <div className="flex space-x-2 md:space-x-3">
        <p className="text-xs md:text-sm">have an account?</p>
        <Link
          href="/auth/login"
          className="flex-1 text-emerald-600 text-xs md:text-sm"
        >
          login
        </Link>
        <Link
          href="/auth/resend-verification"
          className="text-emerald-600 text-xs md:text-sm"
        >
          resend email
        </Link>
      </div>

      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-emerald-200 rounded-xl p-2">
          <TriangleAlert className="text-red-600 shrink-0" size={20} />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {polling && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
          <Mail className="text-emerald-600 shrink-0" size={20} />
          <div>
            <p className="text-emerald-600 text-xs">{message}</p>
          </div>
        </div>
      )}

      {!polling && message && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
          <MessageSquare className="text-emerald-600 shrink-0" size={20} />{" "}
          <p className="text-green-600 text-sm">{message}</p>
        </div>
      )}

      <Button
        type="submit"
        variant="special"
        disabled={isSubmitting || polling || loading}
        className="w-full"
      >
        {isSubmitting ? (
          <>Creating account...</>
        ) : polling ? (
          <>
            Waiting for verification...
            <Spinner size="sm" color="text-white" />
          </>
        ) : (
          "Signup"
        )}
      </Button>
    </form>
  );
}
