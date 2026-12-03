import { z } from "zod";

export const checkoutSchema = z.object({
  selectedAddressId: z.union([z.number(), z.literal("new")]).nullable(),
  saveAddress: z.boolean(),
  label: z.string().trim().min(1, "Address label is required."),
  recipientName: z.string().trim().min(1, "Full name is required."),
  phone: z.string().trim().min(7, "Please enter a valid phone number."),
  addressLine1: z.string().trim().min(1, "Street address is required."),
  addressLine2: z.string().trim(),
  city: z.string().trim().min(1, "City or town is required."),
  region: z.string().trim().min(1, "Region is required."),
  postalCode: z.string().trim(),
  country: z.string().trim().min(1, "Country is required."),
  paymentMethod: z.enum(
    ["MOBILE_MONEY", "CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY"],
    { message: "Please select a payment method." },
  ),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
