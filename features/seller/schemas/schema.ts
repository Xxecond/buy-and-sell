import { z } from "zod";

export const sellerApplicationSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name."),
  mainCategoryId: z.string().min(1, "Select a main business category."),
  subcategoryId: z.string().optional(),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a valid phone number.")
    .max(20, "Phone number is too long."),
  address: z.string().trim().min(3, "Enter your business address."),
  description: z
    .string()
    .trim()
    .min(20, "Tell us a bit more about your business (at least 20 characters)."),
});

export type SellerApplicationValues = z.infer<typeof sellerApplicationSchema>;
