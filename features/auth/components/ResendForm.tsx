"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, MessageSquare, TriangleAlert } from "lucide-react";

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
import { Polling } from "@/features/auth/hooks/pollingSession";
import {
  resendSchema,
  type ResendValues,
} from "@/features/auth/schemas/schema";

export default function ResendForm() {
  const [message, setMessage] = useState("");
  const { loading, resendEmail } = useAuth();
  const { startPolling, polling } = Polling();

  const form = useForm<ResendValues>({
    resolver: zodResolver(resendSchema),
    defaultValues: {
      email: "",
    },
  });

  const {
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = form;

  const onSubmit = async (values: ResendValues) => {
    if (loading || polling) return;

    setMessage("");

    try {
      const response = await resendEmail(values.email);
      setMessage(response.message);
      startPolling(response.data.verificationCheckId);
    } catch (err: unknown) {
      setError("root", {
        message:
          typeof err === "string" ? err : "Failed to send verification email.",
      });
    }
  };

  return (
    <div className="w-5/6 flex flex-col space-y-5">
      <Form {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col space-y-5"
        >
          <p className="text-sm text-gray-600 text-center">
            Enter your email to receive a verification link.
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
                    disabled={polling}
                    {...field}
                    onChange={(e) =>
                      field.onChange(e.target.value.toLowerCase())
                    }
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

          {polling && (
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
              <Mail className="text-emerald-600 shrink-0" size={20} />
              <div>
                <p className="text-emerald-600 text-xs mt-0.5">{message}</p>
              </div>
            </div>
          )}

          {!polling && message && (
            <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-2">
              <MessageSquare className="text-emerald-600 shrink-0" size={20} />
              <p className="text-green-600 text-sm text-center">{message}</p>
            </div>
          )}

          <Button
            type="submit"
            variant="special"
            disabled={isSubmitting || loading || polling}
          >
            {isSubmitting || loading ? (
              "Sending..."
            ) : polling ? (
              <>
                Waiting for verification...
                <Spinner size="sm" color="text-green" />
              </>
            ) : (
              "Send email"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
