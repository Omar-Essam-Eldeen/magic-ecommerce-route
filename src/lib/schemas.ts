/**
 * Zod schemas for Server Action input validation (server-side only —
 * never import into Client Components; pass plain props instead).
 */

import { z } from "zod";
import type { ActionState } from "./types";

const emailField = z.email("Please enter a valid email address");
const passwordField = z
  .string()
  .min(6, "Password must be at least 6 characters");
// Egyptian mobile format accepted by the Route API.
const phoneField = z
  .string()
  .regex(/^01[0125][0-9]{8}$/, "Please enter a valid Egyptian mobile number");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(60),
    email: emailField,
    password: passwordField,
    rePassword: z.string().min(1, "Please confirm your password"),
    phone: phoneField,
  })
  .refine((d) => d.password === d.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const forgotSchema = z.object({
  email: emailField,
});

export const resetCodeSchema = z.object({
  email: emailField,
  resetCode: z
    .string()
    .regex(/^\d{5,6}$/, "Enter the 5–6 digit code sent to your email"),
});

export const resetPasswordSchema = z
  .object({
    email: emailField,
    newPassword: passwordField,
    // Optional so forms without a confirm field still validate.
    rePassword: z.string().optional(),
  })
  .refine((d) => !d.rePassword || d.newPassword === d.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const addressSchema = z.object({
  name: z.string().min(2, "Address name is required"),
  details: z.string().min(5, "Please enter the full address details"),
  phone: phoneField,
  city: z.string().min(2, "City is required"),
});

export const updateAddressSchema = addressSchema.extend({
  id: z.string().min(1, "Address id is required"),
});

export const reviewSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  review: z.string().min(2, "Please write a short review").max(1000),
  rating: z.coerce.number().int().min(1, "Pick a rating").max(5),
});

export const updateReviewSchema = z.object({
  id: z.string().min(1, "Review id is required"),
  review: z.string().min(2, "Please write a short review").max(1000),
  rating: z.coerce.number().int().min(1, "Pick a rating").max(5),
});

/**
 * Checkout accepts either an existing addressId OR a full new address
 * (name/details/phone/city). postalCode is optional either way.
 */
export const checkoutSchema = z
  .object({
    addressId: z.string().optional(),
    name: z.string().optional(),
    details: z.string().optional(),
    phone: z.string().optional(),
    city: z.string().optional(),
    postalCode: z.string().optional(),
  })
  .refine(
    (d) =>
      Boolean(d.addressId) ||
      (Boolean(d.details && d.details.length >= 5) &&
        Boolean(d.phone && /^01[0125][0-9]{8}$/.test(d.phone)) &&
        Boolean(d.city && d.city.length >= 2)),
    {
      message: "Choose a saved address or enter a complete new address",
      path: ["addressId"],
    },
  );

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: emailField,
  phone: z.union([phoneField, z.literal("")]).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    password: passwordField,
    rePassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.password === d.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  });

export const couponSchema = z.object({
  couponName: z.string().min(1, "Enter a coupon code"),
});

export const qtySchema = z.object({
  count: z.coerce.number().int().min(1).max(99),
});

export const productIdSchema = z.object({
  productId: z.string().min(1, "Product is required"),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: emailField,
  subject: z.string().max(120).optional(),
  message: z.string().min(5, "Please write your message").max(2000),
});

export const newsletterSchema = z.object({
  email: emailField,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

/**
 * Validate FormData against a schema.
 * Returns { data } on success or { state } with a ready-to-return
 * ActionState (first error message + per-field errors).
 */
export function parseForm<T>(
  schema: z.ZodType<T>,
  formData: FormData,
): { data: T; state?: undefined } | { data?: undefined; state: ActionState } {
  const raw = Object.fromEntries(formData.entries());
  const result = schema.safeParse(raw);
  if (result.success) return { data: result.data };
  const flat = z.flattenError(result.error) as {
    formErrors: string[];
    fieldErrors: Record<string, string[] | undefined>;
  };
  const fieldErrors: Record<string, string[]> = {};
  for (const [key, msgs] of Object.entries(flat.fieldErrors)) {
    if (msgs && msgs.length > 0) fieldErrors[key] = msgs;
  }
  const firstFieldError = Object.values(fieldErrors)[0]?.[0];
  return {
    state: {
      error: firstFieldError ?? flat.formErrors[0] ?? "Please check the form and try again",
      fieldErrors,
    },
  };
}
