"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert, Mail } from "lucide-react";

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
import { forgotPassword, maskEmail } from "@/features/auth/services/auth";
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/features/auth/schemas/schema";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [success, setSuccess] = useState(false);

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const {
    handleSubmit,
    setError,
    getValues,
    formState: { isSubmitting, errors },
  } = form;

  const onSubmit = async (values: ForgotPasswordValues) => {
    try {
      const response = await forgotPassword(values.email);

      if (!response.success) {
        setError("root", { message: response.message });
        return;
      }

      setSuccess(true);
    } catch (err: unknown) {
      setError("root", {
        message:
          typeof err === "string"
            ? err
            : "Unable to process your request. Please try again.",
      });
    }
  };

  if (success) {
    return (
      <div className="mt-10 w-5/6 space-y-5">
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
          <Mail className="text-emerald-600 shrink-0" size={20} />
          <div>
            <p className="text-emerald-600 text-xs">
              We&apos;ve sent a password reset link to{" "}
              <strong>{maskEmail(getValues("email"))}. </strong>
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
    <Form {...form}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col space-y-5 w-5/6"
      >
        <p className="text-sm text-gray-600 text-center">
          Enter your email to receive a password reset link.
        </p>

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
                  {...field}
                  onChange={(e) => field.onChange(e.target.value.toLowerCase())}
                />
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
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </Button>
      </form>
    </Form>
  );
}
