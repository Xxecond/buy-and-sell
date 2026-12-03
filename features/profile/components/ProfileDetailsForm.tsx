"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail } from "lucide-react";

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
import { useAuth } from "@/contexts/auth/authContext";
import { queryKeys } from "@/lib/react-query/queryKeys";
import { updateProfile } from "@/features/profile/services/profile";
import type { ProfileUpdatePayload } from "@/features/auth/types";
import {
  profileSchema,
  type ProfileFormValues,
} from "../schemas/schema";

interface ProfileDetailsFormProps {
  initialName?: string | null;
  initialPhone?: string | null;
  email: string;
  onCancel: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
}

export function ProfileDetailsForm({
  initialName,
  initialPhone,
  email,
  onCancel,
  onSuccess,
  onError,
}: ProfileDetailsFormProps) {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialName ?? "",
      phone: initialPhone ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      name: initialName ?? "",
      phone: initialPhone ?? "",
    });
  }, [initialName, initialPhone, form]);

  const mutation = useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => updateProfile(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.profile.details }),
        queryClient.invalidateQueries({ queryKey: queryKeys.auth.currentUser }),
      ]);
      await refreshUser();
      onSuccess();
    },
    onError: (error: Error) => {
      onError(error.message || "Unable to update your profile.");
    },
  });

  const onSubmit = (values: ProfileFormValues) => {
    onError("");
    mutation.mutate({
      name: values.name,
      phone: values.phone || null,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Full name <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your full name"
                    disabled={mutation.isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Phone number
                </FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    inputMode="tel"
                    placeholder="024 000 0000"
                    disabled={mutation.isPending}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-slate-500">
            <Mail size={17} />
            <span className="text-sm font-semibold">Email address</span>
          </div>
          <p className="mt-2 text-sm font-semibold text-slate-800">{email}</p>
          <p className="mt-1 text-xs text-slate-400">
            Your email address cannot be changed here.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              form.reset({
                name: initialName ?? "",
                phone: initialPhone ?? "",
              });
              onCancel();
            }}
            disabled={mutation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={mutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {mutation.isPending && (
              <Loader2 size={16} className="mr-2 animate-spin" />
            )}
            Save changes
          </Button>
        </div>
      </form>
    </Form>
  );
}
