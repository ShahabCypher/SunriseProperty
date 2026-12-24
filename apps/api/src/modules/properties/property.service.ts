import type { Types } from "mongoose";
import Property, { type PropertyDocument } from "./property.model.ts";
import type { UserDocument } from "../users/users.model.ts";
import { AppError } from "../../middleware/errorHandler.ts";
import { escapeRegex, matchEveryWord } from "../../middleware/security.ts";
import { deleteFromLocal } from "../../middleware/upload.ts";

const EARTH_RADIUS_METERS = 6378100;

// City centres, [longitude, latitude]. A home belongs to a city by name or by being near its centre,
// so Malibu and Beverly Hills show up under Los Angeles
const CITY_CENTERS: Record<string, [number, number]> = {
  dubai: [55.27, 25.2],
  "los angeles": [-118.24, 34.05],
  miami: [-80.19, 25.76],
};
const CITY_RADIUS_METERS = 60000;

const withinRadius = (center: [number, number], meters: number) => ({
  $geoWithin: { $centerSphere: [center, meters / EARTH_RADIUS_METERS] },
});

const SEARCH_FIELDS = [
  "name",
  "location.address",
  "location.city",
  "location.country",
  "propertyType",
  "features",
];
const FILLER_WORDS = /^(a|an|and|at|by|for|in|near|of|on|the|to|with)$/i;

// Every typed word has to match part of at least one field; plurals match the singular too.
// Descriptions mention other towns and homes, so they only count when nothing else matches.
// shortcut: reads every listing, move to a search index once there are thousands
const searchConditions = (search: string, inDescription: boolean) =>
  matchEveryWord(
    search
      .split(/\s+/)
      .filter((word) => word && !FILLER_WORDS.test(word))
      .map((word) => (word.length > 3 ? word.replace(/s$/i, "") : word)),
    inDescription ? [...SEARCH_FIELDS, "description"] : SEARCH_FIELDS,
  );

type Id = string | Types.ObjectId;
type Role = string;
type PropertyQueryField =
  | "page"
  | "limit"
  | "search"
  | "country"
  | "city"
  | "propertyType"
  | "status"
  | "minPrice"
  | "maxPrice"
  | "bedrooms"
  | "bathrooms"
  | "minArea"
  | "maxArea"
  | "buildYear"
  | "isFeatured"
  | "sortBy"
  | "sortOrder"
  | "latitude"
  | "longitude"
  | "radius";
// Query strings after validation: scalar values, except repeatable features
export type PropertyQuery = Partial<Record<PropertyQueryField, string>> & {
  features?: string | string[];
};
type MongoFilter = Record<string, unknown>;
type Range = { $gte?: number; $lte?: number };

const isCastError = (error: unknown) => (error as Error).name === "CastError";

const ALLOWED_UPDATE_FIELDS = [
  "name",
  "description",
  "location",
  "price",
  "details",
  "propertyType",
  "status",
  "features",
  "agent",
];

export const assertPropertyAccess = (
  property: { owner?: unknown; agent?: unknown },
  userId: Id,
  userRole: Role,
  { allowAgent = true, message = "Not authorized to modify this property" } = {},
) => {
  const uid = String(userId);
  const isOwner = String(property.owner) === uid;
  const isAgent = allowAgent && property.agent && String(property.agent) === uid;
  const isAdmin = userRole === "admin";

  if (!isOwner && !isAgent && !isAdmin) {
    throw new AppError(message, 403);
  }
};

const isSafeHttpUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const buildImageEntries = (imageUrls: string[] = [], propertyName = "") =>
  imageUrls.map((imageUrl) => {
    if (!isSafeHttpUrl(imageUrl)) {
      throw new AppError("Image URLs must use http or https", 400);
    }
    return {
      url: imageUrl,
      filename: "",
      originalName: "",
      alt: `${propertyName} image`,
      isPrimary: false,
    };
  });

// Puts a property's images in the order of imageUrls, the cover first. An image whose URL is
// unchanged keeps its record; the ones no longer listed come back as removed.
export const arrangeImages = <T extends { url: string }>(
  images: T[],
  imageUrls: string[],
  propertyName: string,
) => {
  if (imageUrls.length > 10) {
    throw new AppError("Maximum 10 images allowed per property", 400);
  }
  const removed = [...images];
  const arranged = imageUrls.map((url, index) => {
    const at = removed.findIndex((image) => image.url === url);
    const image = at >= 0 ? removed.splice(at, 1)[0] : buildImageEntries([url], propertyName)[0];
    return Object.assign(image, { isPrimary: index === 0 });
  });
  return { arranged, removed };
};

export const pickPropertyUpdates = (updateData: Record<string, unknown>, userRole: Role) => {
  const updates: Record<string, unknown> = {};
  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  }
  if (updateData.isFeatured !== undefined) {
    if (userRole !== "admin") {
      throw new AppError("Only admins can change featured status", 403);
    }
    updates.isFeatured = updateData.isFeatured;
  }
  return updates;
};

// Get all properties with filtering, pagination, and search
const findProperties = async (queryParams: PropertyQuery, inDescription = false) => {
  const {
    page = 1,
    limit = 12,
    search,
    country,
    city,
    propertyType,
    status = "available",
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    maxArea,
    buildYear,
    features,
    isFeatured,
    sortBy = "createdAt",
    sortOrder = "desc",
    latitude,
    longitude,
    radius = 10000, // 10km default
  } = queryParams;

  // Build filter object
  const filter: MongoFilter = { isActive: true };
  const conditions: MongoFilter[] = search ? searchConditions(search, inDescription) : [];

  if (status && status !== "all") {
    filter.status = status;
  }

  if (country) {
    filter["location.country"] = new RegExp(escapeRegex(country), "i");
  }

  if (city) {
    const byName = { "location.city": new RegExp(escapeRegex(city), "i") };
    const center = CITY_CENTERS[city.toLowerCase()];
    conditions.push(
      center
        ? { $or: [byName, { "location.coordinates": withinRadius(center, CITY_RADIUS_METERS) }] }
        : byName,
    );
  }

  if (propertyType) {
    filter.propertyType = propertyType;
  }

  // Price filtering
  if (minPrice || maxPrice) {
    const price: Range = {};
    if (minPrice) price.$gte = parseFloat(minPrice);
    if (maxPrice) price.$lte = parseFloat(maxPrice);
    filter["price.amount"] = price;
  }

  // Property details filtering
  if (bedrooms) {
    filter["details.bedrooms"] = { $gte: parseInt(bedrooms, 10) };
  }

  if (bathrooms) {
    filter["details.bathrooms"] = { $gte: parseFloat(bathrooms) };
  }

  if (minArea || maxArea) {
    const area: Range = {};
    if (minArea) area.$gte = parseFloat(minArea);
    if (maxArea) area.$lte = parseFloat(maxArea);
    filter["details.area.value"] = area;
  }

  if (buildYear) {
    filter["details.buildYear"] = parseInt(buildYear, 10);
  }

  if (features && features.length > 0) {
    const featuresArray = Array.isArray(features) ? features : [features];
    filter.features = { $in: featuresArray };
  }

  if (isFeatured !== undefined) {
    filter.isFeatured = isFeatured === "true";
  }

  // Geospatial search ($geoWithin, unlike $near, works with countDocuments)
  if (latitude && longitude) {
    filter["location.coordinates"] = withinRadius(
      [parseFloat(longitude), parseFloat(latitude)],
      parseInt(String(radius), 10),
    );
  }

  if (conditions.length > 0) filter.$and = conditions;

  const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  // Build sort object
  const sort: Record<string, 1 | -1> = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

  try {
    // Execute query with aggregation for better performance
    const [properties, totalCount] = await Promise.all([
      Property.find(filter)
        .populate("owner", "name email")
        .populate("agent", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limitNum),
      Property.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    return {
      properties,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    };
  } catch {
    throw new AppError("Failed to fetch properties", 500);
  }
};

export const getAllProperties = async (queryParams: PropertyQuery) => {
  const result = await findProperties(queryParams);
  return queryParams.search && result.pagination.totalCount === 0
    ? findProperties(queryParams, true)
    : result;
};

export const getAvailableTypes = () =>
  Property.distinct("propertyType", { isActive: true, status: "available" });

// Get property by ID; countView skips admins and the owner so staff browsing doesn't inflate views
export const getPropertyById = async (
  propertyId: Id,
  {
    countView = false,
    hideDrafts = false,
    viewer = null,
  }: { countView?: boolean; hideDrafts?: boolean; viewer?: UserDocument | null } = {},
) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    })
      .populate("owner", "name email role")
      .populate("agent", "name email role");

    if (!property || (hideDrafts && property.status === "off-market")) {
      throw new AppError("Property not found", 404);
    }

    const isStaffView =
      viewer &&
      (viewer.role === "admin" ||
        String((property.owner as { _id?: unknown } | null)?._id ?? property.owner) ===
          String(viewer._id));
    if (countView && !isStaffView) {
      // A view is not an edit, so updatedAt stays as it is
      await Property.updateOne(
        { _id: property._id },
        { $inc: { views: 1 } },
        { timestamps: false },
      );
      property.views += 1;
    }

    return property;
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Create new property
export const createProperty = async (
  propertyData: Record<string, unknown>,
  ownerId: Id,
  userRole: Role,
  imageUrls: string[] = [],
) => {
  if (imageUrls.length > 10) {
    throw new AppError("Maximum 10 images allowed per property", 400);
  }

  const images = buildImageEntries(imageUrls, String(propertyData.name ?? ""));
  if (images.length > 0) {
    images[0].isPrimary = true;
  }

  const property = new Property({
    ...pickPropertyUpdates(propertyData, userRole),
    owner: ownerId,
    images,
  });

  await property.save();

  await property.populate("owner", "name email");
  if (property.agent) {
    await property.populate("agent", "name email");
  }

  return property;
};

// Update property
export const updateProperty = async (
  propertyId: Id,
  updateData: Record<string, unknown>,
  userId: Id,
  userRole: Role,
) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    assertPropertyAccess(property, userId, userRole, {
      message: "Not authorized to update this property",
    });

    const allowedUpdates = pickPropertyUpdates(updateData, userRole);
    Object.assign(property, allowedUpdates);

    const images =
      updateData.imageUrls !== undefined
        ? arrangeImages([...property.images], updateData.imageUrls as string[], property.name)
        : undefined;
    if (images) property.set("images", images.arranged);

    if (allowedUpdates.status === "sold" && !property.soldAt) {
      property.soldAt = new Date();
    } else if (allowedUpdates.status && allowedUpdates.status !== "sold") {
      property.soldAt = null;
    }

    await property.save();

    // Legacy uploads that were replaced or removed; the save already went through, so a leftover file is harmless
    await Promise.allSettled(
      (images?.removed ?? [])
        .filter((image) => image.filename)
        .map((image) => deleteFromLocal(image.filename!)),
    );

    await property.populate("owner", "name email");
    if (property.agent) {
      await property.populate("agent", "name email");
    }

    return property;
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Delete property (soft delete)
export const deleteProperty = async (propertyId: Id, userId: Id, userRole: Role) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    assertPropertyAccess(property, userId, userRole, {
      allowAgent: false,
      message: "Not authorized to delete this property",
    });

    property.isActive = false;
    await property.save();

    return { message: "Property deleted successfully" };
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Permanently delete property
export const permanentlyDeleteProperty = async (propertyId: Id, _userId: Id, userRole: Role) => {
  try {
    const property = await Property.findById(propertyId);

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    // Check authorization (admin only for permanent delete)
    if (userRole !== "admin") {
      throw new AppError("Not authorized to permanently delete properties", 403);
    }

    // Delete images from local storage (skip URL-based images)
    if (property.images && property.images.length > 0) {
      await Promise.allSettled(
        property.images
          .filter((image) => image.filename)
          .map((image) => deleteFromLocal(image.filename!)),
      );
    }

    await Property.findByIdAndDelete(propertyId);

    return { message: "Property permanently deleted successfully" };
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Add images (by URL) to property
export const addPropertyImages = async (
  propertyId: Id,
  userId: Id,
  userRole: Role,
  imageUrls: string[] = [],
) => {
  const property = await Property.findOne({
    _id: propertyId,
    isActive: true,
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  assertPropertyAccess(property, userId, userRole);

  if (property.images.length + imageUrls.length > 10) {
    throw new AppError("Maximum 10 images allowed per property", 400);
  }

  property.images.push(...buildImageEntries(imageUrls, property.name));
  await property.save();

  return property;
};

// Remove image from property
export const removePropertyImage = async (
  propertyId: Id,
  imageId: Id,
  userId: Id,
  userRole: Role,
) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    assertPropertyAccess(property, userId, userRole);

    const image = property.images.id(imageId);
    if (!image) {
      throw new AppError("Image not found", 404);
    }

    // Delete from local storage (skip for URL-based images)
    if (image.filename) {
      await deleteFromLocal(image.filename);
    }

    // Remove from property
    property.images.pull(imageId);

    // If removed image was primary, set first remaining image as primary
    if (image.isPrimary && property.images.length > 0) {
      property.images[0].isPrimary = true;
    }

    await property.save();

    return property;
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid ID", 400);
    }
    throw error;
  }
};

// Set primary image
export const setPrimaryImage = async (propertyId: Id, imageId: Id, userId: Id, userRole: Role) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    assertPropertyAccess(property, userId, userRole);

    await property.setPrimaryImage(imageId);

    return property;
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid ID", 400);
    }
    throw error;
  }
};

// Get properties by owner
export const getPropertiesByOwner = async (ownerId: Id, queryParams: PropertyQuery) => {
  const { page = "1", limit = "12", status } = queryParams;

  const filter: MongoFilter = { owner: ownerId, isActive: true };

  if (status && status !== "all") {
    filter.status = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  try {
    const [properties, totalCount] = await Promise.all([
      Property.find(filter)
        .populate("agent", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Property.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    return {
      properties,
      pagination: {
        currentPage: pageNum,
        totalPages,
        totalCount,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    };
  } catch {
    throw new AppError("Failed to fetch properties", 500);
  }
};

// Get nearby properties
export const getNearbyProperties = async (
  latitude: number,
  longitude: number,
  maxDistance = 10000,
  limit = 10,
) => {
  try {
    const properties = await Property.find({
      "location.coordinates": {
        $near: {
          $geometry: { type: "Point", coordinates: [longitude, latitude] },
          $maxDistance: maxDistance, // in meters
        },
      },
      isActive: true,
      status: { $ne: "off-market" },
    })
      .populate("owner", "name email")
      .populate("agent", "name email")
      .limit(limit);

    return properties;
  } catch {
    throw new AppError("Failed to fetch nearby properties", 500);
  }
};

// Get property statistics
export const getPropertyStats = async () => {
  try {
    const stats = await Property.aggregate([
      {
        $match: { isActive: true },
      },
      {
        $group: {
          _id: null,
          totalProperties: { $sum: 1 },
          availableProperties: {
            $sum: { $cond: [{ $eq: ["$status", "available"] }, 1, 0] },
          },
          soldProperties: {
            $sum: { $cond: [{ $eq: ["$status", "sold"] }, 1, 0] },
          },
          rentedProperties: {
            $sum: { $cond: [{ $eq: ["$status", "rented"] }, 1, 0] },
          },
          averagePrice: { $avg: "$price.amount" },
          totalViews: { $sum: "$views" },
        },
      },
      {
        $project: {
          _id: 0,
          totalProperties: 1,
          availableProperties: 1,
          soldProperties: 1,
          rentedProperties: 1,
          averagePrice: { $round: ["$averagePrice", 2] },
          totalViews: 1,
        },
      },
    ]);

    // Get property type distribution
    const typeStats = await Property.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$propertyType", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Get location distribution
    const locationStats = await Property.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$location.city", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return {
      overall: stats[0] || {},
      byType: typeStats,
      byLocation: locationStats,
    };
  } catch {
    throw new AppError("Failed to fetch property statistics", 500);
  }
};

// Search properties with advanced filters
export const searchProperties = async (searchParams: PropertyQuery) => {
  return await getAllProperties(searchParams);
};

// Update property status
export const updatePropertyStatus = async (
  propertyId: Id,
  status: PropertyDocument["status"],
  userId: Id,
  userRole: Role,
) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    assertPropertyAccess(property, userId, userRole, {
      message: "Not authorized to update this property",
    });

    property.status = status;

    // Set soldAt date if status is sold
    if (status === "sold") {
      property.soldAt = new Date();
    } else if (property.soldAt) {
      property.soldAt = null;
    }

    await property.save();

    return property;
  } catch (error) {
    if (isCastError(error)) {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};
