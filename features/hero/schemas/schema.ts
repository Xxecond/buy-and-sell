import { z } from "zod";

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const imageFileSchema = z
  .instanceof(File)
  .nullable()
  .refine(
    (file) => !file || ACCEPTED_IMAGE_TYPES.includes(file.type),
    "Please select a JPG, PNG, or WebP image.",
  )
  .refine(
    (file) => !file || file.size <= MAX_IMAGE_SIZE,
    "Images must be 5MB or smaller.",
  );

export const heroSlideSchema = z
  .object({
    heading: z.string().max(150, "Heading is too long."),
    description: z.string().max(500, "Description is too long."),
    buttonText: z.string().max(50, "Button text is too long."),
    buttonLink: z.string().max(2048, "Button link is too long."),
    textPosition: z.enum(["left", "center", "right"]),
    verticalPosition: z.enum(["top", "center", "bottom"]),
    textAlignment: z.enum(["left", "center", "right"]),
    textColor: z.string(),
    headingSize: z.enum(["small", "medium", "large", "extra-large"]),
    contentSpacing: z.enum(["compact", "normal", "relaxed", "spacious"]),
    backgroundImage: imageFileSchema,
    foregroundImage: imageFileSchema,
    hasExistingImage: z.boolean(),
  })
  .refine(
    (data) =>
      data.hasExistingImage ||
      Boolean(data.backgroundImage) ||
      Boolean(data.foregroundImage),
    {
      message: "Please select at least one image.",
      path: ["backgroundImage"],
    },
  );

export type HeroSlideFormValues = z.infer<typeof heroSlideSchema>;
