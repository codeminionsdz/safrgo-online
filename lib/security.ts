import { z } from "zod"

export const emailSchema = z.string().trim().email().max(254)

export const nameSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[\p{L}\p{N}\p{M} .,'-]+$/u, "Name contains invalid characters")

export const passwordSchema = z
  .string()
  .min(10)
  .max(128)
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number")

export const agencyNameSchema = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[\p{L}\p{N}\p{M} .,'&()-]+$/u, "Agency name contains invalid characters")

export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")

export const signupSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: z.enum(["traveler", "agency"]),
    agencyName: agencyNameSchema.optional(),
    acceptTerms: z.boolean().refine(Boolean, "You must accept the terms"),
  })
  .superRefine((value, ctx) => {
    if (value.role === "agency" && !value.agencyName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Agency name is required for agency accounts",
        path: ["agencyName"],
      })
    }
  })

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
})

export const uploadRequestSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"]),
  contentLength: z.number().int().positive(),
  purpose: z.enum([
    "offer",
    "agency-logo",
    "agency-cover",
    "message",
    "profile-avatar",
    "profile-document",
    "subscription-receipt",
  ]),
  variant: z.enum(["original", "thumbnail"]).optional(),
})

