import { z } from "zod";
import { bool, num, objectId, queryNum, queryText, required, text } from "./fields.ts";

export const PROPERTY_TYPES = [
  "house",
  "apartment",
  "condo",
  "townhouse",
  "villa",
  "studio",
  "commercial",
  "land",
] as const;
export const PROPERTY_STATUSES = ["available", "sold", "rented", "pending", "off-market"] as const;
export const CURRENCIES = [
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
] as const;
export const AREA_UNITS = ["sqm", "sqft"] as const;
export const PROPERTY_SORT_FIELDS = [
  "createdAt",
  "name",
  "price.amount",
  "views",
  "details.area.value",
  "details.buildYear",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];
export type AreaUnit = (typeof AREA_UNITS)[number];

export const MAX_BUILD_YEAR = new Date().getFullYear() + 2;
const BUILD_YEAR_MESSAGE = `Build year must be between 1800 and ${MAX_BUILD_YEAR}`;

const coordinate = (message: string, limit: number) =>
  z.number({ error: message }).min(-limit, message).max(limit, message);

// GeoJSON order: [longitude, latitude]
export const coordinatesSchema = z.tuple(
  [
    coordinate("Longitude must be between -180 and 180", 180),
    coordinate("Latitude must be between -90 and 90", 90),
  ],
  { error: "Coordinates must be an array with exactly 2 elements" },
);

const httpUrl = z.string({ error: "Each image URL must be a string" }).superRefine((url, ctx) => {
  // Files uploaded before images became URLs; the API only accepts ones the property already has
  if (url.startsWith("/uploads/")) return;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    ctx.addIssue({ code: "custom", message: "Invalid image URL format" });
    return;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    ctx.addIssue({ code: "custom", message: "Image URLs must use http or https" });
  }
});

// One URL or a list of them
export const imageUrlsSchema = z.union([httpUrl, z.array(httpUrl)], {
  error: "Each image URL must be a string",
});

export const propertyStatusSchema = z.enum(PROPERTY_STATUSES, { error: "Invalid status" });

// Create and update share every rule; on update each field is optional and blanks say "cannot be empty"
const propertyShape = (update: boolean) => {
  const opt = <T extends z.ZodType>(schema: T) => (update ? schema.optional() : schema);
  const place = (field: string) =>
    required(update ? `${field} cannot be empty` : `${field} is required`);

  return {
    name: opt(text(3, 100, "Property name must be between 3 and 100 characters")),
    description: opt(text(10, 10000, "Description must be between 10 and 10000 characters")),
    location: opt(
      z.object(
        {
          country: opt(place("Country")),
          city: opt(place("City")),
          address: opt(place("Address")),
          coordinates: opt(
            z.object(
              {
                type: z.literal("Point", { error: "Coordinate type must be 'Point'" }).optional(),
                coordinates: opt(coordinatesSchema),
              },
              { error: "Coordinates are required" },
            ),
          ),
        },
        { error: "Location is required" },
      ),
    ),
    price: opt(
      z.object(
        {
          amount: opt(num("Price must be a positive number", { min: 0 })),
          currency: z.enum(CURRENCIES, { error: "Invalid currency" }).optional(),
        },
        { error: "Price is required" },
      ),
    ),
    details: opt(
      z.object(
        {
          bedrooms: opt(num("Bedrooms must be between 0 and 50", { min: 0, max: 50, int: true })),
          bathrooms: opt(num("Bathrooms must be between 0 and 50", { min: 0, max: 50 })),
          area: opt(
            z.object(
              {
                value: opt(num("Area must be at least 1", { min: 1 })),
                unit: opt(
                  z.enum(AREA_UNITS, { error: "Area unit must be either 'sqm' or 'sqft'" }),
                ),
              },
              { error: "Area is required" },
            ),
          ),
          buildYear: opt(num(BUILD_YEAR_MESSAGE, { min: 1800, max: MAX_BUILD_YEAR, int: true })),
        },
        { error: "Property details are required" },
      ),
    ),
    propertyType: opt(z.enum(PROPERTY_TYPES, { error: "Invalid property type" })),
    status: propertyStatusSchema.optional(),
    features: z
      .array(text(1, 50, "Each feature must be between 1 and 50 characters"), {
        error: "Features must be an array",
      })
      .optional(),
    agent: objectId("Invalid agent ID").optional(),
    isFeatured: bool("isFeatured must be a boolean").optional(),
  };
};

export const propertyCreateSchema = z.object({
  ...propertyShape(false),
  imageUrls: imageUrlsSchema.optional(),
});

export const propertyUpdateSchema = z.object({
  ...propertyShape(true),
  // The whole list in display order, the cover first; images left out are removed
  imageUrls: z.array(httpUrl, { error: "Image URLs must be an array" }).optional(),
});

export const addImagesSchema = z.object({
  imageUrls: z.preprocess(
    (v) => (v ? v : undefined),
    z.union([httpUrl, z.array(httpUrl)], {
      error: (issue) =>
        issue.input === undefined
          ? "At least one image URL is required"
          : "Each image URL must be a string",
    }),
  ),
});

export const propertyStatusUpdateSchema = z.object({ status: propertyStatusSchema });

export const propertyQuerySchema = z.object({
  page: queryNum("Page must be a positive integer", { min: 1, int: true }).optional(),
  limit: queryNum("Limit must be between 1 and 100", { min: 1, max: 100, int: true }).optional(),
  search: queryText(1, 100, "Search term must be between 1 and 100 characters").optional(),
  country: queryText(1, 50, "Country must be between 1 and 50 characters").optional(),
  city: queryText(1, 50, "City must be between 1 and 50 characters").optional(),
  propertyType: z.enum(PROPERTY_TYPES, { error: "Invalid property type" }).optional(),
  status: z.enum([...PROPERTY_STATUSES, "all"], { error: "Invalid status" }).optional(),
  minPrice: queryNum("Minimum price must be a positive number", { min: 0 }).optional(),
  maxPrice: queryNum("Maximum price must be a positive number", { min: 0 }).optional(),
  bedrooms: queryNum("Bedrooms must be a non-negative integer", { min: 0, int: true }).optional(),
  bathrooms: queryNum("Bathrooms must be a non-negative number", { min: 0 }).optional(),
  minArea: queryNum("Minimum area must be a positive number", { min: 0 }).optional(),
  maxArea: queryNum("Maximum area must be a positive number", { min: 0 }).optional(),
  buildYear: queryNum(BUILD_YEAR_MESSAGE, { min: 1800, max: MAX_BUILD_YEAR, int: true }).optional(),
  latitude: queryNum("Latitude must be between -90 and 90", { min: -90, max: 90 }).optional(),
  longitude: queryNum("Longitude must be between -180 and 180", { min: -180, max: 180 }).optional(),
  radius: queryNum("Radius must be between 100 and 100000 meters", {
    min: 100,
    max: 100000,
    int: true,
  }).optional(),
  isFeatured: z
    .enum(["true", "false", "0", "1"], { error: "isFeatured must be a boolean" })
    .optional(),
  sortBy: z.enum(PROPERTY_SORT_FIELDS, { error: "Invalid sort field" }).optional(),
  sortOrder: z.enum(["asc", "desc"], { error: "Sort order must be 'asc' or 'desc'" }).optional(),
});

export type PropertyInput = z.input<typeof propertyCreateSchema>;
export type PropertyUpdateInput = z.input<typeof propertyUpdateSchema>;
export type PropertyQuery = z.infer<typeof propertyQuerySchema>;
