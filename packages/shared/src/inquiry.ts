import { z } from "zod";
import { objectId, optionalFalsy, queryNum, queryText, text } from "./fields.ts";

export const INQUIRY_STATUSES = ["new", "handled"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const inquirySchema = z.object({
  name: text(2, 80, "Name must be between 2 and 80 characters"),
  email: z
    .string({ error: "Please provide a valid email" })
    .trim()
    .pipe(z.email({ error: "Please provide a valid email" })),
  phone: optionalFalsy(
    z
      .string()
      .trim()
      .regex(/^[+\d\s().-]{5,30}$/, "Please provide a valid phone number"),
  ),
  subject: text(2, 150, "Subject must be between 2 and 150 characters"),
  message: text(10, 5000, "Message must be between 10 and 5000 characters"),
  propertyInterest: optionalFalsy(z.string().trim().max(50, "Property interest is too long")),
  property: optionalFalsy(objectId("Invalid property")),
});

export const inquiryQuerySchema = z.object({
  page: queryNum("Page must be a positive integer", { min: 1, int: true }).optional(),
  limit: queryNum("Limit must be between 1 and 100", { min: 1, max: 100, int: true }).optional(),
  status: z.enum([...INQUIRY_STATUSES, "all"], { error: "Invalid status" }).optional(),
  search: queryText(1, 100, "Search term must be between 1 and 100 characters").optional(),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES, { error: "Invalid status" }),
});

export type InquiryInput = z.input<typeof inquirySchema>;
