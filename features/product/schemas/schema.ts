import { z } from "zod";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 6;

export const createProductSchema = z.object({
  title: z.string().trim().min(2, "Enter a product title."),
  description: z.string().trim().min(10, "Enter a clear product description."),
  price: z
    .string()
    .trim()
    .min(1, "Enter a product price.")
    .refine(
      (val) => Number.isFinite(Number(val)) && Number(val) >= 0,
      "Enter a valid price.",
    ),
  stock: z
    .string()
    .trim()
    .min(1, "Enter stock quantity.")
    .refine(
      (val) => Number.isInteger(Number(val)) && Number(val) >= 0,
      "Enter a valid whole number for stock.",
    ),
  mainCategoryId: z.string().min(1, "Select a main category."),
  categoryId: z.string().min(1, "Select a subcategory."),
  gender: z.enum(["", "MEN", "WOMEN", "UNISEX"]),
  ageGroup: z.enum(["", "ADULT", "KIDS", "BABY"]),
  brand: z.string().trim(),
  material: z.string().trim(),
  condition: z.enum(["", "NEW", "LIKE_NEW", "GOOD", "FAIR"]),
  sizes: z.array(z.string()),
  colors: z.array(z.string()),
  images: z
    .array(z.instanceof(File))
    .min(1, "Upload at least one product image.")
    .max(MAX_IMAGES, `You can upload a maximum of ${MAX_IMAGES} images.`)
    .refine(
      (files) =>
        files.every((file) => ACCEPTED_IMAGE_TYPES.includes(file.type)),
      "Only JPG, PNG, and WebP images are allowed.",
    )
    .refine(
      (files) => files.every((file) => file.size <= MAX_IMAGE_SIZE),
      "Each image must be 5MB or smaller.",
    ),
});

export const editProductSchema = z
  .object({
    title: z.string().trim().min(2, "Product title is required."),
    description: z.string().trim().min(10, "Product description is required."),
    price: z
      .string()
      .trim()
      .min(1, "Enter a product price.")
      .refine(
        (val) => Number.isFinite(Number(val)) && Number(val) >= 0,
        "Enter a valid product price.",
      ),
    stock: z
      .string()
      .trim()
      .min(1, "Enter stock quantity.")
      .refine(
        (val) => Number.isInteger(Number(val)) && Number(val) >= 0,
        "Enter a valid whole-number stock quantity.",
      ),
    mainCategoryId: z.string().min(1, "Select a main category."),
    categoryId: z.string().min(1, "Please select a product subcategory."),
    gender: z.enum(["", "MEN", "WOMEN", "UNISEX"]),
    ageGroup: z.enum(["", "ADULT", "KIDS", "BABY"]),
    brand: z.string().trim(),
    material: z.string().trim(),
    condition: z.enum(["", "NEW", "LIKE_NEW", "GOOD", "FAIR"]),
    sizes: z.array(z.string()),
    newImages: z
      .array(z.instanceof(File))
      .refine(
        (files) =>
          files.every((file) => ACCEPTED_IMAGE_TYPES.includes(file.type)),
        "Only JPG, PNG, and WebP images are allowed.",
      )
      .refine(
        (files) => files.every((file) => file.size <= MAX_IMAGE_SIZE),
        "Each image must be 5MB or smaller.",
      ),
    existingImageCount: z.number().int().min(0),
  })
  .refine(
    (data) => data.existingImageCount + data.newImages.length <= MAX_IMAGES,
    {
      message: `You can upload a maximum of ${MAX_IMAGES} images.`,
      path: ["newImages"],
    },
  );

export type EditProductFormValues = z.infer<typeof editProductSchema>;

export type CreateProductFormValues = z.infer<typeof createProductSchema>;
