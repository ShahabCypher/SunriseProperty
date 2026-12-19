import { z } from "zod";

// Field builders shared by the schemas. Messages match the API's error responses.

export const OBJECT_ID = /^[0-9a-fA-F]{24}$/;

export const objectId = (message: string) => z.string({ error: message }).regex(OBJECT_ID, message);

export const text = (min: number, max: number, message: string) =>
  z.string({ error: message }).trim().min(min, message).max(max, message);

// Required non-blank text, e.g. "Country is required"
export const required = (message: string) => z.string({ error: message }).trim().min(1, message);

// Number given as a number or a numeric string (JSON bodies and FormData both reach the API)
export const num = (
  message: string,
  { min, max, int = false }: { min?: number; max?: number; int?: boolean } = {}
) =>
  z
    .union([z.number(), z.string().trim().min(1).transform(Number)], { error: message })
    .pipe(
      z
        .number({ error: message })
        .refine((n) => !int || Number.isInteger(n), message)
        .refine((n) => min === undefined || n >= min, message)
        .refine((n) => max === undefined || n <= max, message)
    );

// true/false as booleans or the strings a form or query string sends
export const bool = (message: string) =>
  z.union([z.boolean(), z.enum(["true", "false", "0", "1"])], { error: message });

// Query-string versions: validate the string, keep it a string
const numeric = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const integer = /^[-+]?\d+$/;

export const queryNum = (
  message: string,
  { min, max, int = false }: { min?: number; max?: number; int?: boolean } = {}
) =>
  z
    .string({ error: message })
    .trim()
    .refine((v) => {
      if (!(int ? integer : numeric).test(v)) return false;
      const n = Number(v);
      return (min === undefined || n >= min) && (max === undefined || n <= max);
    }, message);

export const queryText = (min: number, max: number, message: string) =>
  z.string({ error: message }).trim().min(min, message).max(max, message);

// Optional where any falsy value ("", null, 0) counts as not given
export const optionalFalsy = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v ? v : undefined), schema.optional());
