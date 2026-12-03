"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/contexts/auth/authContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  loginSchema,
  type LoginValues,
} from "@/features/auth/schemas/schema";

type LoginFormProps = {
  className?: string;
};

export default function LoginForm({ className = "" }: LoginFormProps) {
  const router = useRouter();
  const { login, loading, refreshUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = form;

  const onSubmit = async (values: LoginValues) => {
    try {
      await login(values.email, values.password);
      await refreshUser();
      router.push("/");
    } catch (err: unknown) {
      setError("root", {
        message:
          typeof err === "string"
            ? err
            : "Login failed. Please try again later.",
      });
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className={`w-5/6 flex flex-col space-y-5 max-[350px]:space-y-3 max-[350px]:w-[78%] ${className}`}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm md:text-base">Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="andrewsampadu9@gmail.com"
                  autoComplete="email"
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-sm md:text-base">Password</FormLabel>
              <FormControl>
                <div aria-label="pd-section" className="relative">
                  <Input
                    autoComplete="current-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="•••••••••••••"
                    {...field}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-black absolute translate-x-1/2 right-10 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeIcon className="w-6 h-6 md:w-8 md:h-8" />
                    ) : (
                      <EyeOffIcon className="w-6 h-6 md:w-8 md:h-8" />
                    )}
                  </button>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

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

        {errors.root && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-2">
            <TriangleAlert className="text-red-600 shrink-0" size={20} />
            <p className="text-red-600 text-sm">{errors.root.message}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || loading}
          variant="special"
          className="w-full"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>
    </Form>
  );
}
