import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  phone: z
    .string()
    .trim()
    .max(20, "Phone number is too long.")
    .refine(
      (val) => val.length === 0 || val.length >= 7,
      "Enter a valid phone number.",
    ),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Select an address label."),
  recipientName: z.string().trim().min(2, "Enter recipient name."),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(20, "Phone number is too long."),
  addressLine1: z.string().trim().min(3, "Enter address line 1."),
  addressLine2: z.string().trim(),
  city: z.string().trim().min(2, "Enter a city."),
  region: z.string().trim().min(2, "Enter a region."),
  postalCode: z.string().trim(),
  country: z.string().trim().min(2, "Enter a country."),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export type ProfileFormValues = z.infer<typeof profileSchema>;
