"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon, TriangleAlert } from "lucide-react";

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
import { resetPassword } from "@/features/auth/services/auth";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/features/auth/schemas/schema";

interface ResetPasswordFormProps {
  token: string;
}

export default function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = form;

  const onSubmit = async (values: ResetPasswordValues) => {
    try {
      await resetPassword(token, values.newPassword);
      setSuccess(true);
    } catch (err: unknown) {
      setError("root", {
        message:
          typeof err === "string"
            ? err
            : "Unable to reset password. Please try again.",
      });
    }
  };

  if (success) {
    return (
      <div className="space-y-5">
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <p className="text-emerald-700 text-sm">
            Your password has been changed successfully. You can now log in with
            your new password.
          </p>
        </div>

        <Button
          onClick={() => router.push("/auth/login")}
          variant="special"
          className="w-full"
        >
          Go to Login
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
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

        {errors.root && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-2">
            <TriangleAlert className="text-red-600 shrink-0" size={20} />
            <p className="text-red-600 text-sm">{errors.root.message}</p>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          variant="special"
          className="w-full"
        >
          {isSubmitting ? "Resetting Password..." : "Reset Password"}
        </Button>
      </form>
    </Form>
  );
}
