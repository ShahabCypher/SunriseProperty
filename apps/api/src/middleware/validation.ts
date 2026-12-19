import type { RequestHandler } from "express";
import { z } from "zod";
import validator from "validator";
import {
  addImagesSchema,
  inquiryQuerySchema,
  inquirySchema,
  inquiryStatusSchema,
  loginSchema,
  objectId,
  passwordChangeSchema,
  propertyCreateSchema,
  propertyQuerySchema,
  propertyStatusUpdateSchema,
  propertyUpdateSchema,
  registerSchema,
  userQuerySchema,
  userUpdateSchema,
} from "@sunrise/shared";

type Obj = Record<string, unknown>;

type ValidationError = { field: string; message: string; value: unknown };

const valueAt = (input: unknown, path: PropertyKey[]) =>
  path.reduce<unknown>(
    (curr, key) => (curr && typeof curr === "object" ? (curr as Obj)[key as string] : undefined),
    input
  );

// Validates request parts against Zod schemas. Like the express-validator chains it replaced,
// validated fields are written back sanitized (trimmed, normalized) and other keys are left as sent.
export const validate =
  (schemas: { params?: z.ZodType; query?: z.ZodType; body?: z.ZodType }): RequestHandler =>
  (req, res, next) => {
    const errors: ValidationError[] = [];
    const parsed: { params?: Obj; query?: Obj; body?: Obj } = {};

    for (const part of ["params", "query", "body"] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const input = req[part] ?? {};
      const result = schema.safeParse(input);
      if (result.success) {
        parsed[part] = result.data as Obj;
      } else {
        for (const issue of result.error.issues) {
          errors.push({
            field: issue.path.join("."),
            message: issue.message,
            value: valueAt(input, issue.path),
          });
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    if (parsed.params) req.params = { ...req.params, ...parsed.params } as typeof req.params;
    if (parsed.body) req.body = { ...req.body, ...parsed.body };
    if (parsed.query) {
      // Express 5 req.query is a getter returning a fresh object on each read
      Object.defineProperty(req, "query", {
        value: { ...req.query, ...parsed.query },
        configurable: true,
        writable: true,
        enumerable: true,
      });
    }
    next();
  };

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const setNestedValue = (target: Obj, parts: string[], value: unknown) => {
  if (parts.some((p) => !p || p.startsWith("$") || FORBIDDEN_KEYS.has(p))) {
    return;
  }
  let curr = target;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (!curr[key] || typeof curr[key] !== "object" || Array.isArray(curr[key])) {
      curr[key] = {};
    }
    curr = curr[key] as Obj;
  }
  curr[parts[parts.length - 1]] = value;
};

const stripDangerousKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stripDangerousKeys);
  if (value && typeof value === "object") {
    const clean: Obj = {};
    for (const [key, entry] of Object.entries(value)) {
      if (key.startsWith("$") || FORBIDDEN_KEYS.has(key)) continue;
      clean[key] = stripDangerousKeys(entry);
    }
    return clean;
  }
  return value;
};

// Preprocess property data from FormData (expands dot-notation keys and parses coordinates)
type PropertyBody = Obj & {
  location?: { coordinates?: { coordinates?: unknown } };
};

export const preprocessPropertyData: RequestHandler = (req, res, next) => {
  try {
    const normalized: PropertyBody = {};
    for (const key of Object.keys(req.body || {})) {
      if (key.startsWith("$") || FORBIDDEN_KEYS.has(key)) continue;
      const val = stripDangerousKeys(req.body[key]);
      if (key.includes(".")) {
        setNestedValue(normalized, key.split("."), val);
      } else {
        normalized[key] = val;
      }
    }

    const geo = normalized.location?.coordinates;
    const coords = geo?.coordinates;
    if (geo && typeof coords === "string") {
      try {
        geo.coordinates = JSON.parse(coords);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid coordinates format",
          error: (error as Error).message,
        });
      }
    }

    if (geo && Array.isArray(geo.coordinates)) {
      geo.coordinates = geo.coordinates.map((n: unknown) =>
          typeof n === "string" && n.trim() !== "" ? Number(n) : n
        );
    }

    req.body = normalized;
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Error processing property data",
      error: (error as Error).message,
    });
  }
};


// Stored emails were normalized at sign-up (e.g. Gmail dots removed), so every lookup must match
const normalizedEmail = <T extends z.ZodType<string>>(schema: T) =>
  schema.transform((email) => validator.normalizeEmail(email) || email);

export const validateUserRegistration = validate({
  body: registerSchema.extend({ email: normalizedEmail(registerSchema.shape.email) }),
});

export const validateUserLogin = validate({
  body: loginSchema.extend({ email: normalizedEmail(loginSchema.shape.email) }),
});

export const validateUserUpdate = validate({
  body: userUpdateSchema.extend({
    email: normalizedEmail(userUpdateSchema.shape.email.unwrap()).optional(),
  }),
});

export const validatePasswordChange = validate({ body: passwordChangeSchema });

export const validatePropertyCreation = validate({ body: propertyCreateSchema });

export const validatePropertyUpdate = validate({ body: propertyUpdateSchema });

export const validatePropertyStatusUpdate = validate({ body: propertyStatusUpdateSchema });

export const validatePropertyQuery = validate({ query: propertyQuerySchema });

export const validateObjectId = (paramName: string) =>
  validate({ params: z.object({ [paramName]: objectId(`Invalid ${paramName} format`) }) });

export const validateQueryParams = validate({ query: userQuerySchema });

export const validateAddImages = validate({ body: addImagesSchema });

export const validateInquiry = validate({ body: inquirySchema });

export const validateInquiryQuery = validate({ query: inquiryQuerySchema });

export const validateInquiryStatus = validate({ body: inquiryStatusSchema });

// Token validation (accepts refreshToken in httpOnly cookie or request body)
export const validateRefreshToken: RequestHandler = (req, res, next) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token || typeof token !== "string") {
    return res.status(401).json({
      success: false,
      message: "Refresh token is required",
    });
  }
  next();
};
