"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { queryKeys } from "@/lib/react-query/queryKeys";
import {
  createProfileAddress,
  updateProfileAddress,
  type ProfileAddress,
} from "@/features/profile/services/profile";
import type {
  AddressPayload,
  AddressUpdatePayload,
} from "@/features/auth/types";
import { addressSchema, type AddressFormValues } from "../schemas/schema";

const DEFAULT_VALUES: AddressFormValues = {
  label: "Home",
  recipientName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  region: "",
  postalCode: "",
  country: "Ghana",
};

interface AddressFormProps {
  editingAddress: ProfileAddress | null;
  isFirstAddress: boolean;
  onCancel: () => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
  onPendingChange?: (pending: boolean) => void;
}

export function AddressForm({
  editingAddress,
  isFirstAddress,
  onCancel,
  onSuccess,
  onError,
  onPendingChange,
}: AddressFormProps) {
  const queryClient = useQueryClient();

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (editingAddress) {
      form.reset({
        label: editingAddress.label || "Home",
        recipientName: editingAddress.recipientName || "",
        phone: editingAddress.phone || "",
        addressLine1: editingAddress.addressLine1 || "",
        addressLine2: editingAddress.addressLine2 || "",
        city: editingAddress.city || "",
        region: editingAddress.region || "",
        postalCode: editingAddress.postalCode || "",
        country: editingAddress.country || "Ghana",
      });
    } else {
      form.reset(DEFAULT_VALUES);
    }
  }, [editingAddress, form]);

  const refreshAddresses = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.profile.addresses });

  const createMutation = useMutation({
    mutationFn: createProfileAddress,
    onSuccess: async () => {
      await refreshAddresses();
      onSuccess("Address added successfully.");
    },
    onError: (error: Error) => {
      onError(error.message || "Something went wrong. Please try again.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateProfileAddress,
    onSuccess: async () => {
      await refreshAddresses();
      onSuccess("Address updated successfully.");
    },
    onError: (error: Error) => {
      onError(error.message || "Something went wrong. Please try again.");
    },
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    onPendingChange?.(isSaving);
  }, [isSaving, onPendingChange]);

  const onSubmit = (values: AddressFormValues) => {
    const payload: AddressPayload = {
      label: values.label || "Home",
      recipientName: values.recipientName,
      phone: values.phone,
      addressLine1: values.addressLine1,
      addressLine2: values.addressLine2 || null,
      city: values.city,
      region: values.region,
      postalCode: values.postalCode || null,
      country: values.country || "Ghana",
    };

    if (editingAddress) {
      const updatePayload: AddressUpdatePayload = payload;
      updateMutation.mutate({
        addressId: editingAddress.id,
        payload: updatePayload,
      });
      return;
    }

    createMutation.mutate({
      ...payload,
      isDefault: isFirstAddress,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-slate-700">
                Address label
              </FormLabel>
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={isSaving}
              >
                <FormControl>
                  <SelectTrigger className="w-full rounded-xl border-slate-200">
                    <SelectValue placeholder="Select address type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Home">Home</SelectItem>
                  <SelectItem value="Office">Office</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="recipientName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Recipient name <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Andrews Ampadu"
                    disabled={isSaving}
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
                  Phone number <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    inputMode="tel"
                    placeholder="053 1467 213"
                    disabled={isSaving}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="addressLine1"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-slate-700">
                Address line 1 <span className="text-rose-500">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="House number, street name or landmark"
                  disabled={isSaving}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="addressLine2"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-slate-700">
                Address line 2 (optional)
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Apartment, floor, additional directions"
                  disabled={isSaving}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  City <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Accra"
                    disabled={isSaving}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="region"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Region <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Greater Accra"
                    disabled={isSaving}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="postalCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Postal code (optional)
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Postal code"
                    disabled={isSaving}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-semibold text-slate-700">
                  Country <span className="text-rose-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input placeholder="Country" disabled={isSaving} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={isSaving}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {isSaving && <Loader2 size={16} className="mr-2 animate-spin" />}
            {editingAddress ? "Save changes" : "Save address"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
