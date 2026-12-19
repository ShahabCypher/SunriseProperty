import type { RequestHandler } from "express";
import { body, param, query, validationResult } from "express-validator";

type Obj = Record<string, unknown>;

// Handle validation errors
export const handleValidationErrors: RequestHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: "path" in error ? error.path : error.type,
        message: error.msg,
        value: "value" in error ? error.value : undefined,
      })),
    });
  }
  next();
};

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

// Unicode letters so names like "José O'Brien" or "Anne-Marie" are accepted
const NAME_PATTERN = /^[\p{L}\s'.-]+$/u;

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

const validateCoordinates = (coords: unknown) => {
  if (!Array.isArray(coords) || coords.length !== 2) {
    throw new Error("Coordinates must be [longitude, latitude]");
  }
  const [longitude, latitude] = coords;
  if (
    typeof longitude !== "number" ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Longitude must be between -180 and 180");
  }
  if (
    typeof latitude !== "number" ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new Error("Latitude must be between -90 and 90");
  }
  return true;
};

const validateImageUrls = (value: unknown) => {
  const urls = Array.isArray(value) ? value : [value];
  for (const url of urls) {
    if (typeof url !== "string") {
      throw new Error("Each image URL must be a string");
    }
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      throw new Error("Invalid image URL format");
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("Image URLs must use http or https");
    }
  }
  return true;
};

// User registration validation
export const validateUserRegistration = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters")
    .matches(NAME_PATTERN)
    .withMessage("Name can only contain letters, spaces, apostrophes, dots and hyphens"),

  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one lowercase letter, one uppercase letter, and one number"
    ),

  handleValidationErrors,
];

// User login validation
export const validateUserLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),

  body("password").notEmpty().withMessage("Password is required"),

  handleValidationErrors,
];

// User update validation
export const validateUserUpdate = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters")
    .matches(NAME_PATTERN)
    .withMessage("Name can only contain letters, spaces, apostrophes, dots and hyphens"),

  body("email")
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),

  body("role")
    .optional()
    .isIn(["user", "agent", "admin"])
    .withMessage("Invalid role specified"),

  handleValidationErrors,
];

// Password change validation
export const validatePasswordChange = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "New password must contain at least one lowercase letter, one uppercase letter, and one number"
    ),

  body("confirmPassword").custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error("Password confirmation does not match");
    }
    return true;
  }),

  handleValidationErrors,
];

// Property creation validation
export const validatePropertyCreation = [
  body("name")
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Property name must be between 3 and 100 characters"),

  body("description")
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage("Description must be between 10 and 10000 characters"),

  body("location.country").trim().notEmpty().withMessage("Country is required"),

  body("location.city").trim().notEmpty().withMessage("City is required"),

  body("location.address").trim().notEmpty().withMessage("Address is required"),

  body("location.coordinates.coordinates")
    .isArray({ min: 2, max: 2 })
    .withMessage("Coordinates must be an array with exactly 2 elements")
    .custom(validateCoordinates),

  body("location.coordinates.type")
    .optional()
    .equals("Point")
    .withMessage("Coordinate type must be 'Point'"),

  body("price.amount")
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),

  body("price.currency")
    .optional()
    .isIn([
      "USD",
      "EUR",
      "GBP",
      "CAD",
      "AUD",
      "JPY",
      "CHF",
      "SEK",
      "NOK",
      "DKK",
    ])
    .withMessage("Invalid currency"),

  body("details.bedrooms")
    .isInt({ min: 0, max: 50 })
    .withMessage("Bedrooms must be between 0 and 50"),

  body("details.bathrooms")
    .isFloat({ min: 0, max: 50 })
    .withMessage("Bathrooms must be between 0 and 50"),

  body("details.area.value")
    .isFloat({ min: 1 })
    .withMessage("Area must be at least 1"),

  body("details.area.unit")
    .isIn(["sqm", "sqft"])
    .withMessage("Area unit must be either 'sqm' or 'sqft'"),

  body("details.buildYear")
    .isInt({ min: 1800, max: new Date().getFullYear() + 2 })
    .withMessage(
      `Build year must be between 1800 and ${new Date().getFullYear() + 2}`
    ),

  body("propertyType")
    .isIn([
      "house",
      "apartment",
      "condo",
      "townhouse",
      "villa",
      "studio",
      "commercial",
      "land",
    ])
    .withMessage("Invalid property type"),

  body("status")
    .optional()
    .isIn(["available", "sold", "rented", "pending", "off-market"])
    .withMessage("Invalid status"),

  body("features")
    .optional()
    .isArray()
    .withMessage("Features must be an array"),

  body("features.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Each feature must be between 1 and 50 characters"),

  body("agent").optional().isMongoId().withMessage("Invalid agent ID"),

  body("isFeatured")
    .optional()
    .isBoolean()
    .withMessage("isFeatured must be a boolean"),

  body("imageUrls").optional().custom(validateImageUrls),

  handleValidationErrors,
];

// Property update validation
export const validatePropertyUpdate = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Property name must be between 3 and 100 characters"),

  body("description")
    .optional()
    .trim()
    .isLength({ min: 10, max: 10000 })
    .withMessage("Description must be between 10 and 10000 characters"),

  body("location.country")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Country cannot be empty"),

  body("location.city")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("City cannot be empty"),

  body("location.address")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Address cannot be empty"),

  body("location.coordinates.coordinates")
    .optional()
    .isArray({ min: 2, max: 2 })
    .withMessage("Coordinates must be an array with exactly 2 elements")
    .custom(validateCoordinates),

  body("location.coordinates.type")
    .optional()
    .equals("Point")
    .withMessage("Coordinate type must be 'Point'"),

  body("price.amount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a positive number"),

  body("price.currency")
    .optional()
    .isIn([
      "USD",
      "EUR",
      "GBP",
      "CAD",
      "AUD",
      "JPY",
      "CHF",
      "SEK",
      "NOK",
      "DKK",
    ])
    .withMessage("Invalid currency"),

  body("details.bedrooms")
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage("Bedrooms must be between 0 and 50"),

  body("details.bathrooms")
    .optional()
    .isFloat({ min: 0, max: 50 })
    .withMessage("Bathrooms must be between 0 and 50"),

  body("details.area.value")
    .optional()
    .isFloat({ min: 1 })
    .withMessage("Area must be at least 1"),

  body("details.area.unit")
    .optional()
    .isIn(["sqm", "sqft"])
    .withMessage("Area unit must be either 'sqm' or 'sqft'"),

  body("details.buildYear")
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() + 2 })
    .withMessage(
      `Build year must be between 1800 and ${new Date().getFullYear() + 2}`
    ),

  body("propertyType")
    .optional()
    .isIn([
      "house",
      "apartment",
      "condo",
      "townhouse",
      "villa",
      "studio",
      "commercial",
      "land",
    ])
    .withMessage("Invalid property type"),

  body("status")
    .optional()
    .isIn(["available", "sold", "rented", "pending", "off-market"])
    .withMessage("Invalid status"),

  body("features")
    .optional()
    .isArray()
    .withMessage("Features must be an array"),

  body("features.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Each feature must be between 1 and 50 characters"),

  body("agent").optional().isMongoId().withMessage("Invalid agent ID"),

  body("isFeatured")
    .optional()
    .isBoolean()
    .withMessage("isFeatured must be a boolean"),

  handleValidationErrors,
];

// Property status update validation
export const validatePropertyStatusUpdate = [
  body("status")
    .isIn(["available", "sold", "rented", "pending", "off-market"])
    .withMessage("Invalid status"),

  handleValidationErrors,
];

// Property search query validation
export const validatePropertyQuery = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("search")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Search term must be between 1 and 100 characters"),

  query("country")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Country must be between 1 and 50 characters"),

  query("city")
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("City must be between 1 and 50 characters"),

  query("propertyType")
    .optional()
    .isIn([
      "house",
      "apartment",
      "condo",
      "townhouse",
      "villa",
      "studio",
      "commercial",
      "land",
    ])
    .withMessage("Invalid property type"),

  query("status")
    .optional()
    .isIn(["available", "sold", "rented", "pending", "off-market", "all"])
    .withMessage("Invalid status"),

  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum price must be a positive number"),

  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum price must be a positive number"),

  query("bedrooms")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Bedrooms must be a non-negative integer"),

  query("bathrooms")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Bathrooms must be a non-negative number"),

  query("minArea")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Minimum area must be a positive number"),

  query("maxArea")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Maximum area must be a positive number"),

  query("buildYear")
    .optional()
    .isInt({ min: 1800, max: new Date().getFullYear() + 2 })
    .withMessage(
      `Build year must be between 1800 and ${new Date().getFullYear() + 2}`
    ),

  query("latitude")
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be between -90 and 90"),

  query("longitude")
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be between -180 and 180"),

  query("radius")
    .optional()
    .isInt({ min: 100, max: 100000 })
    .withMessage("Radius must be between 100 and 100000 meters"),

  query("isFeatured")
    .optional()
    .isBoolean()
    .withMessage("isFeatured must be a boolean"),

  query("sortBy")
    .optional()
    .isIn([
      "createdAt",
      "name",
      "price.amount",
      "views",
      "details.area.value",
      "details.buildYear",
    ])
    .withMessage("Invalid sort field"),

  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be 'asc' or 'desc'"),

  handleValidationErrors,
];

// MongoDB ObjectId validation
export const validateObjectId = (paramName: string) => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} format`),

  handleValidationErrors,
];

// Query parameters validation
export const validateQueryParams = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("search")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Search term must be between 1 and 100 characters"),

  query("q")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Search term must be between 1 and 100 characters"),

  query("role")
    .optional()
    .isIn(["user", "agent", "admin"])
    .withMessage("Invalid role filter"),

  query("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be a boolean value"),

  handleValidationErrors,
];

export const validateAddImages = [
  body("imageUrls")
    .exists({ values: "falsy" })
    .withMessage("At least one image URL is required")
    .custom(validateImageUrls),
  handleValidationErrors,
];

// Contact form submission
export const validateInquiry = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters"),
  body("email").trim().isEmail().withMessage("Please provide a valid email"),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^[+\d\s().-]{5,30}$/)
    .withMessage("Please provide a valid phone number"),
  body("subject")
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage("Subject must be between 2 and 150 characters"),
  body("message")
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage("Message must be between 10 and 5000 characters"),
  body("propertyInterest")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 50 })
    .withMessage("Property interest is too long"),
  body("property")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid property"),
  handleValidationErrors,
];

export const validateInquiryQuery = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
  query("status")
    .optional()
    .isIn(["new", "handled", "all"])
    .withMessage("Invalid status"),
  handleValidationErrors,
];

export const validateInquiryStatus = [
  body("status").isIn(["new", "handled"]).withMessage("Invalid status"),
  handleValidationErrors,
];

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
