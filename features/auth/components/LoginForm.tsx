"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";
import { EyeIcon, EyeOffIcon, TriangleAlert } from "lucide-react";
import Link from "next/link";

type LoginFormProps = {
  className?: string;
};

export default function LoginForm({ className }: LoginFormProps) {
  const router = useRouter();

  const { login, loading, refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      await login(email, password);
      await refreshUser();
      router.push("/");
    } catch (err: unknown) {
      setError(
        typeof err === "string" ? err : "Login failed, Please try again later.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`w-5/6 flex flex-col space-y-5 max-[350px]:space-y-3 max-[350px]:w-[78%] ${className}`}
    >
      <label htmlFor="email" className="m-0 text-sm md:text-base">
        Email
      </label>
      <input
        type="email"
        placeholder="andrewsampadu9@gmail.com"
        value={email}
        autoComplete="email"
        onChange={(e) => setEmail(e.target.value.toLowerCase())}
        className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        required
      />
      <label htmlFor="password" className="m-0 text-sm md:text-base">
        Password
      </label>
      <div aria-label="pd-section" className="relative">
        <input
          id="password"
          autoComplete="new-password"
          type={showPassword ? "text" : "password"}
          placeholder="•••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full rounded-xl border border-slate-400 bg-white px-4 py-3 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="text-black absolute translate-x-1/2 right-10 top-1/2 -translate-y-1/2 "
        >
          {showPassword ? (
            <EyeIcon className="w-6 h-6 md:w-8 md:h-8" />
          ) : (
            <EyeOffIcon className="w-6 h-6 md:w-8 md:h-8" />
          )}
        </button>
      </div>

      <div className="flex space-x-3">
        <p className="text-xs md:text-sm">Don&apos;t have an account?</p>
        <Link
          href="/auth/signup"
          className="text-emerald-600 text-xs md:text-sm"
        >
          signup
        </Link>
        <Link
          href="/auth/forgot-password"
          className="flex-1 text-right text-emerald-600 text-xs md:text-sm"
        >
          forgot password?
        </Link>
      </div>
      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-emerald-200 rounded-xl p-2">
          <TriangleAlert className="text-red-600 shrink-0" size={20} />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <Button
        type="submit"
        disabled={isSubmitting}
        variant={"special"}
        className="w-full "
      >
        {isSubmitting ? "Logging in..." : "Login"}
      </Button>
    </form>
  );
}
