import Property from "./property.model.js";
import { AppError } from "../../middleware/errorHandler.js";
import { escapeRegex } from "../../middleware/security.js";
import { deleteFromLocal, getImageUrl } from "../../middleware/upload.js";

const EARTH_RADIUS_METERS = 6378100;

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
  property,
  userId,
  userRole,
  { allowAgent = true, message = "Not authorized to modify this property" } = {}
) => {
  const uid = String(userId);
  const isOwner = String(property.owner) === uid;
  const isAgent = allowAgent && property.agent && String(property.agent) === uid;
  const isAdmin = userRole === "admin";

  if (!isOwner && !isAgent && !isAdmin) {
    throw new AppError(message, 403);
  }
};

const isSafeHttpUrl = (url) => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const buildImageEntries = (files = [], imageUrls = [], propertyName = "") => {
  const uploadedImages = files.map((file) => ({
    url: getImageUrl(file.filename),
    filename: file.filename,
    originalName: file.originalname,
    alt: `${propertyName} image`,
    isPrimary: false,
  }));

  const urlImages = imageUrls.map((imageUrl) => {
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

  return [...uploadedImages, ...urlImages];
};

const cleanupFiles = async (files = []) => {
  if (files.length > 0) {
    await Promise.allSettled(files.map((file) => deleteFromLocal(file.filename)));
  }
};

export const pickPropertyUpdates = (updateData, userRole) => {
  const updates = {};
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
export const getAllProperties = async (queryParams) => {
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
  const filter = { isActive: true };

  if (status && status !== "all") {
    filter.status = status;
  }

  if (country) {
    filter["location.country"] = new RegExp(escapeRegex(country), "i");
  }

  if (city) {
    filter["location.city"] = new RegExp(escapeRegex(city), "i");
  }

  if (propertyType) {
    filter.propertyType = propertyType;
  }

  // Price filtering
  if (minPrice || maxPrice) {
    filter["price.amount"] = {};
    if (minPrice) filter["price.amount"].$gte = parseFloat(minPrice);
    if (maxPrice) filter["price.amount"].$lte = parseFloat(maxPrice);
  }

  // Property details filtering
  if (bedrooms) {
    filter["details.bedrooms"] = parseInt(bedrooms, 10);
  }

  if (bathrooms) {
    filter["details.bathrooms"] = { $gte: parseFloat(bathrooms) };
  }

  if (minArea || maxArea) {
    filter["details.area.value"] = {};
    if (minArea) filter["details.area.value"].$gte = parseFloat(minArea);
    if (maxArea) filter["details.area.value"].$lte = parseFloat(maxArea);
  }

  if (buildYear) {
    filter["details.buildYear"] = parseInt(buildYear, 10);
  }

  if (features && features.length > 0) {
    const featuresArray = Array.isArray(features) ? features : [features];
    filter.features = { $in: featuresArray };
  }

  if (isFeatured !== undefined) {
    filter.isFeatured = isFeatured === true || isFeatured === "true";
  }

  // Text search
  if (search) {
    filter.$text = { $search: search };
  }

  // Geospatial search ($geoWithin, unlike $near, works with countDocuments)
  if (latitude && longitude) {
    filter["location.coordinates"] = {
      $geoWithin: {
        $centerSphere: [
          [parseFloat(longitude), parseFloat(latitude)],
          parseInt(radius, 10) / EARTH_RADIUS_METERS,
        ],
      },
    };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  // Build sort object
  const sort = {};
  if (search && !queryParams.sortBy) {
    sort.score = { $meta: "textScore" };
  } else {
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;
  }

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
  } catch (error) {
    throw new AppError("Failed to fetch properties", 500);
  }
};

// Get property by ID; countView skips admins and the owner so staff browsing doesn't inflate views
export const getPropertyById = async (
  propertyId,
  { countView = false, viewer = null } = {}
) => {
  try {
    const property = await Property.findOne({
      _id: propertyId,
      isActive: true,
    })
      .populate("owner", "name email role")
      .populate("agent", "name email role");

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    const isStaffView =
      viewer &&
      (viewer.role === "admin" ||
        String(property.owner?._id ?? property.owner) === String(viewer._id));
    if (countView && !isStaffView) {
      await Property.updateOne({ _id: property._id }, { $inc: { views: 1 } });
      property.views += 1;
    }

    return property;
  } catch (error) {
    if (error.name === "CastError") {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Create new property
export const createProperty = async (
  propertyData,
  ownerId,
  userRole,
  files = [],
  imageUrls = []
) => {
  try {
    if (files.length + imageUrls.length > 10) {
      throw new AppError("Maximum 10 images allowed per property", 400);
    }

    const images = buildImageEntries(files, imageUrls, propertyData.name);

    // Set first image as primary
    if (images.length > 0) {
      images[0].isPrimary = true;
    }

    const propertyFields = pickPropertyUpdates(propertyData, userRole);

    const property = new Property({
      ...propertyFields,
      owner: ownerId,
      images,
    });

    await property.save();

    // Populate owner and agent data
    await property.populate("owner", "name email");
    if (property.agent) {
      await property.populate("agent", "name email");
    }

    return property;
  } catch (error) {
    await cleanupFiles(files);
    throw error;
  }
};

// Update property
export const updateProperty = async (
  propertyId,
  updateData,
  userId,
  userRole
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

    if (allowedUpdates.status === "sold" && !property.soldAt) {
      property.soldAt = new Date();
    } else if (allowedUpdates.status && allowedUpdates.status !== "sold") {
      property.soldAt = null;
    }

    await property.save();

    await property.populate("owner", "name email");
    if (property.agent) {
      await property.populate("agent", "name email");
    }

    return property;
  } catch (error) {
    if (error.name === "CastError") {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Delete property (soft delete)
export const deleteProperty = async (propertyId, userId, userRole) => {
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
    if (error.name === "CastError") {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Permanently delete property
export const permanentlyDeleteProperty = async (
  propertyId,
  userId,
  userRole
) => {
  try {
    const property = await Property.findById(propertyId);

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    // Check authorization (admin only for permanent delete)
    if (userRole !== "admin") {
      throw new AppError(
        "Not authorized to permanently delete properties",
        403
      );
    }

    // Delete images from local storage (skip URL-based images)
    if (property.images && property.images.length > 0) {
      await Promise.allSettled(
        property.images
          .filter((image) => image.filename)
          .map((image) => deleteFromLocal(image.filename))
      );
    }

    await Property.findByIdAndDelete(propertyId);

    return { message: "Property permanently deleted successfully" };
  } catch (error) {
    if (error.name === "CastError") {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};

// Add images to property
export const addPropertyImages = async (
  propertyId,
  userId,
  userRole,
  files = [],
  imageUrls = []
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

    // Check image limit
    if (property.images.length + files.length + imageUrls.length > 10) {
      throw new AppError("Maximum 10 images allowed per property", 400);
    }

    const newImages = buildImageEntries(files, imageUrls, property.name);
    property.images.push(...newImages);
    await property.save();

    return property;
  } catch (error) {
    await cleanupFiles(files);
    throw error;
  }
};

// Remove image from property
export const removePropertyImage = async (
  propertyId,
  imageId,
  userId,
  userRole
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
    if (error.name === "CastError") {
      throw new AppError("Invalid ID", 400);
    }
    throw error;
  }
};

// Set primary image
export const setPrimaryImage = async (
  propertyId,
  imageId,
  userId,
  userRole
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

    await property.setPrimaryImage(imageId);

    return property;
  } catch (error) {
    if (error.name === "CastError") {
      throw new AppError("Invalid ID", 400);
    }
    throw error;
  }
};

// Get properties by owner
export const getPropertiesByOwner = async (ownerId, queryParams) => {
  const { page = 1, limit = 12, status } = queryParams;

  const filter = { owner: ownerId, isActive: true };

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
  } catch (error) {
    throw new AppError("Failed to fetch properties", 500);
  }
};

// Get nearby properties
export const getNearbyProperties = async (
  latitude,
  longitude,
  maxDistance = 10000,
  limit = 10
) => {
  try {
    const properties = await Property.findNearby(
      latitude,
      longitude,
      maxDistance
    )
      .populate("owner", "name email")
      .populate("agent", "name email")
      .limit(parseInt(limit));

    return properties;
  } catch (error) {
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
  } catch (error) {
    throw new AppError("Failed to fetch property statistics", 500);
  }
};

// Search properties with advanced filters
export const searchProperties = async (searchParams) => {
  return await getAllProperties(searchParams);
};

// Update property status
export const updatePropertyStatus = async (
  propertyId,
  status,
  userId,
  userRole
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
    } else if (property.soldAt && status !== "sold") {
      property.soldAt = null;
    }

    await property.save();

    return property;
  } catch (error) {
    if (error.name === "CastError") {
      throw new AppError("Invalid property ID", 400);
    }
    throw error;
  }
};
