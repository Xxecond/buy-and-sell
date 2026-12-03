import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters long.");

const confirmPasswordField = z
  .string()
  .min(1, "Please confirm your password.");

export const resetPasswordSchema = z
  .object({
    newPassword: passwordField,
    confirmPassword: confirmPasswordField,
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: emailField,
    password: passwordField,
    confirmPassword: confirmPasswordField,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const resendSchema = z.object({
  email: emailField,
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required."),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ResendValues = z.infer<typeof resendSchema>;
export type LoginValues = z.infer<typeof loginSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
