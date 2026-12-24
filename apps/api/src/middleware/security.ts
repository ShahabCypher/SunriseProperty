import type { RequestHandler } from "express";
import type { CorsOptions } from "cors";
import type { HelmetOptions } from "helmet";
import rateLimit from "express-rate-limit";

// General rate limiting (generous: public browsing and admin work share it)
export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // limit each IP to 1000 requests per windowMs
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiting for auth endpoints
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Refresh runs about every 15 minutes per tab; this only stops token hammering
export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: {
    success: false,
    message: "Too many token refresh attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Contact form: a few messages per visitor, stops inbox spam
export const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "You've sent several messages already. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export const escapeRegex = (str: unknown) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const stripUnsafeKeys = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(stripUnsafeKeys);
  }
  if (value && typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (key.startsWith("$") || key.includes(".") || FORBIDDEN_KEYS.has(key)) {
        continue;
      }
      clean[key] = stripUnsafeKeys(entry);
    }
    return clean;
  }
  return value;
};

// Sanitize user input to prevent NoSQL injection and prototype pollution
export const sanitizeInput: RequestHandler = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = stripUnsafeKeys(req.body);
  }
  if (req.query && typeof req.query === "object") {
    // Express 5 req.query is a getter returning a fresh object on each read
    Object.defineProperty(req, "query", {
      value: stripUnsafeKeys(req.query),
      configurable: true,
      writable: true,
      enumerable: true,
    });
  }
  if (req.params && typeof req.params === "object") {
    req.params = stripUnsafeKeys(req.params) as typeof req.params;
  }

  next();
};

// CORS configuration
export const corsOptions: CorsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

// Security headers configuration
export const helmetOptions: HelmetOptions = {
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
};

// Conditions for $and: every word has to match part of at least one of the fields
export const matchEveryWord = (words: string[], fields: string[]) =>
  words.map((word) => {
    const pattern = new RegExp(escapeRegex(word), "i");
    return { $or: fields.map((field) => ({ [field]: pattern })) };
  });
