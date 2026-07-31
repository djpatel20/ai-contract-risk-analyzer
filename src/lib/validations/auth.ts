import { z } from "zod";

const email = z.email({ error: "Enter a valid email address." }).trim().toLowerCase();

const password = z
  .string()
  .min(12, { error: "Password must be at least 12 characters." })
  .max(128, { error: "Password must be at most 128 characters." })
  .regex(/[a-z]/, { error: "Must include a lowercase letter." })
  .regex(/[A-Z]/, { error: "Must include an uppercase letter." })
  .regex(/[0-9]/, { error: "Must include a number." });

export const signInSchema = z.object({ email, password: z.string().min(1) });

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, { error: "Name is too short." }).max(80),
    email,
    password,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, { error: "You must accept the terms." }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const verifyEmailSchema = z.object({ token: z.string().min(32).max(128) });
export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ token: z.string().min(32).max(128), password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1), password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    error: "Passwords do not match.",
    path: ["confirmPassword"],
  })
  .refine((d) => d.currentPassword !== d.password, {
    error: "New password must differ from the current one.",
    path: ["password"],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  image: z.union([z.url({ error: "Must be a valid URL." }), z.literal("")]).optional(),
});
