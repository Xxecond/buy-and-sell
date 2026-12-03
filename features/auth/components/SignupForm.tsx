"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EyeIcon,
  EyeOffIcon,
  Mail,
  TriangleAlert,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui";
import { Input } from "@/components/ui/input";
import Spinner from "@/components/ui/Spinner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAuth } from "@/contexts/auth/authContext";
import { Polling } from "../hooks/pollingSession";
import {
  signupSchema,
  type SignupValues,
} from "@/features/auth/schemas/schema";

export default function SignupForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const { signup, loading } = useAuth();
  const { startPolling, polling } = Polling();

  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const {
    handleSubmit,
    setError,
    resetField,
    formState: { isSubmitting, errors },
  } = form;

  const onSubmit = async (values: SignupValues) => {
    setMessage("");

    if (polling) return;

    try {
      const response = await signup(values.name, values.email, values.password);
      setMessage(
        response.message || "An email has been sent! Click to verify account.",
      );
      resetField("name");
      resetField("password");
      resetField("confirmPassword");
      startPolling(response.data.verificationCheckId);
    } catch (err: unknown) {
      setError("root", {
        message: typeof err === "string" ? err : "Signup failed.",
      });
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-5/6 max-[350px]:w-[78%] flex flex-col space-y-5 overflow-y-auto"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input
                  type="text"
                  placeholder="Andrews Ampadu"
                  disabled={polling}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="andrewsampadu9@gmail.com"
                  disabled={polling}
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
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div aria-label="pd-section-1" className="relative">
                  <Input
                    autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="•••••••••••"
                    disabled={polling}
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

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl>
                <div aria-label="pd-section-2" className="relative">
                  <Input
                    autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    disabled={polling}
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

        {errors.root && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-2">
            <TriangleAlert className="text-red-600 shrink-0" size={20} />
            <p className="text-red-600 text-sm">{errors.root.message}</p>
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
            <MessageSquare className="text-emerald-600 shrink-0" size={20} />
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
    </Form>
  );
}
