import { z } from "zod";

const clean = (s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
const text = (min, max, label) => z.string().transform(clean).pipe(z.string().min(min, `${label} is required`).max(max, `${label} is too long`));

export const quoteSchema = z.object({
  productId: z.string().uuid().nullable().optional(),
  name: text(2, 100, "Full name"),
  email: z.string().trim().max(200).email("Enter a valid email address"),
  phone: z.string().trim().regex(/^\+?[0-9\s().-]{7,25}$/, "Enter a valid phone number with country code")
    .refine((v) => v.replace(/\D/g, "").length >= 7, "Enter a valid phone number with country code"),
  message: text(5, 2000, "Message"),
  idempotencyKey: z.string().uuid(),
  website: z.string().max(0).optional(), // honeypot
});

export const fieldErrors = (error) => Object.fromEntries(error.issues.map((i) => [i.path[0], i.message]));
