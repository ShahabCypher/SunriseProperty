import express from "express";
import * as propertyController from "./property.controller.ts";
import {
  authenticateToken,
  authorize,
  optionalAuth,
  staffOnlyDrafts,
} from "../../middleware/authMiddleware.ts";
import { limiter } from "../../middleware/security.ts";
import {
  validatePropertyCreation,
  validatePropertyUpdate,
  validatePropertyStatusUpdate,
  validatePropertyQuery,
  validateAddImages,
  validateObjectId,
  preprocessPropertyData,
} from "../../middleware/validation.ts";

const router = express.Router();

// Apply rate limiting to all routes
router.use(limiter);

// Public routes (no authentication required)
router.get("/", validatePropertyQuery, staffOnlyDrafts, propertyController.getAllProperties);
router.get("/types", propertyController.getAvailableTypes);
router.get("/search", validatePropertyQuery, staffOnlyDrafts, propertyController.searchProperties);
router.get(
  "/featured",
  validatePropertyQuery,
  staffOnlyDrafts,
  propertyController.getFeaturedProperties,
);
router.get("/nearby", validatePropertyQuery, propertyController.getNearbyProperties);
router.get(
  "/type/:type",
  validatePropertyQuery,
  staffOnlyDrafts,
  propertyController.getPropertiesByType,
);
router.get(
  "/status/:status",
  validatePropertyQuery,
  staffOnlyDrafts,
  propertyController.getPropertiesByStatus,
);
router.get(
  "/location/:country/:city",
  validatePropertyQuery,
  staffOnlyDrafts,
  propertyController.getPropertiesByLocation,
);
router.get("/:id", validateObjectId("id"), optionalAuth, propertyController.getPropertyById);

// Protected routes (authentication required)
router.use(authenticateToken);

// User routes (authenticated users)
router.get("/owner/my-properties", validatePropertyQuery, propertyController.getMyProperties);

// Property creation (images are URLs in the JSON body)
router.post(
  "/",
  authorize("admin", "agent"),
  preprocessPropertyData,
  validatePropertyCreation,
  propertyController.createProperty,
);

// Property management routes (owner/agent/admin)
router.put(
  "/:id",
  validateObjectId("id"),
  preprocessPropertyData,
  validatePropertyUpdate,
  propertyController.updateProperty,
);

router.patch(
  "/:id/status",
  validateObjectId("id"),
  validatePropertyStatusUpdate,
  propertyController.updatePropertyStatus,
);

router.delete("/:id", validateObjectId("id"), propertyController.deleteProperty);

// Image management routes
router.post(
  "/:id/images",
  validateObjectId("id"),
  validateAddImages,
  propertyController.addPropertyImages,
);

router.delete(
  "/:id/images/:imageId",
  validateObjectId("id"),
  validateObjectId("imageId"),
  propertyController.removePropertyImage,
);

router.patch(
  "/:id/images/:imageId/primary",
  validateObjectId("id"),
  validateObjectId("imageId"),
  propertyController.setPrimaryImage,
);

// Admin and Agent routes
router.use(authorize("admin", "agent"));

// Property statistics
router.get("/admin/stats", propertyController.getPropertyStats);

// Get properties by owner (admin/agent can view any owner's properties)
router.get(
  "/owner/:ownerId",
  validateObjectId("ownerId"),
  validatePropertyQuery,
  propertyController.getPropertiesByOwner,
);

// Admin only routes
router.use(authorize("admin"));

// Featured property management
router.patch(
  "/:id/toggle-featured",
  validateObjectId("id"),
  propertyController.toggleFeaturedStatus,
);

// Bulk operations
router.patch("/bulk/update", propertyController.bulkUpdateProperties);

// Permanent deletion
router.delete(
  "/:id/permanent",
  validateObjectId("id"),
  propertyController.permanentlyDeleteProperty,
);

export default router;
