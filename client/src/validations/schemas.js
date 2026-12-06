import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const customerSignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[0-9+\-\s]{7,18}$/.test(v), "Enter a valid Pakistani phone number"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const providerSignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  categories: z.array(z.enum(["home", "health", "bills", "tutoring"])).min(1, "Select at least one category"),
  areas: z.string().trim().min(2, "Enter at least one service area (e.g. gulshan, dha)"),
  experienceYears: z.coerce.number().int().min(0).max(60),
  bio: z.string().trim().max(500).optional(),
});

export const adminSignupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
  inviteCode: z.string().trim().min(1, "Admin invite code is required"),
});

export const bookingCreateSchema = z.object({
  serviceId: z.string().regex(/^[a-f\d]{24}$/i, "Please select a valid service"),
  area: z.string().trim().min(2, "Select or enter your neighborhood/area").max(60),
  address: z.string().trim().min(5, "Enter your complete street address").max(200),
  scheduledAt: z.string().min(1, "Choose date and time"),
  notes: z.string().trim().max(500).optional(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});

export const topupSchema = z.object({
  amount: z.coerce
    .number()
    .int("Amount must be a whole number in PKR")
    .min(100, "Minimum top-up is PKR 100")
    .max(50000, "Maximum top-up per transaction is PKR 50,000"),
});

export const serviceFormSchema = z.object({
  name: z.string().trim().min(2, "Service name required").max(80),
  category: z.enum(["home", "health", "bills", "tutoring"]),
  description: z.string().trim().max(500).optional(),
  basePrice: z.coerce.number().int().min(1, "Price must be at least PKR 1").max(1000000),
  active: z.boolean().optional(),
});
