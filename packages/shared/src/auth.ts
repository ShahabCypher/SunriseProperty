import { z } from "zod";
import { queryNum, queryText } from "./fields.ts";

export const USER_ROLES = ["user", "agent", "admin"] as const;
export type UserRole = (typeof USER_ROLES)[number];

// Unicode letters so names like "José O'Brien" or "Anne-Marie" are accepted
export const NAME_PATTERN = /^[\p{L}\s'.-]+$/u;
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

const nameField = z
  .string({ error: "Name must be between 2 and 50 characters" })
  .trim()
  .min(2, "Name must be between 2 and 50 characters")
  .max(50, "Name must be between 2 and 50 characters")
  .regex(NAME_PATTERN, "Name can only contain letters, spaces, apostrophes, dots and hyphens");

export const emailField = z.email({ error: "Please provide a valid email" });

const strongPassword = (label: string) =>
  z
    .string({ error: `${label} must be at least 6 characters long` })
    .min(6, `${label} must be at least 6 characters long`)
    .regex(
      STRONG_PASSWORD,
      `${label} must contain at least one lowercase letter, one uppercase letter, and one number`,
    );

export const registerSchema = z.object({
  name: nameField,
  email: emailField,
  password: strongPassword("Password"),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

export const userUpdateSchema = z.object({
  name: nameField.optional(),
  email: emailField.optional(),
  role: z.enum(USER_ROLES, { error: "Invalid role specified" }).optional(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z
      .string({ error: "Current password is required" })
      .min(1, "Current password is required"),
    newPassword: strongPassword("New password"),
    confirmPassword: z.unknown(),
  })
  .refine((d) => d.confirmPassword === d.newPassword, {
    path: ["confirmPassword"],
    message: "Password confirmation does not match",
  });

const searchText = queryText(1, 100, "Search term must be between 1 and 100 characters");

export const userQuerySchema = z.object({
  page: queryNum("Page must be a positive integer", { min: 1, int: true }).optional(),
  limit: queryNum("Limit must be between 1 and 100", { min: 1, max: 100, int: true }).optional(),
  search: searchText.optional(),
  q: searchText.optional(),
  role: z.enum(USER_ROLES, { error: "Invalid role filter" }).optional(),
  isActive: z
    .enum(["true", "false", "0", "1"], { error: "isActive must be a boolean value" })
    .optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
