import express from "express";
import * as inquiryController from "./inquiry.controller.ts";
import {
  authenticateToken,
  authorize,
} from "../../middleware/authMiddleware.ts";
import { inquiryLimiter, limiter } from "../../middleware/security.ts";
import {
  validateInquiry,
  validateInquiryQuery,
  validateInquiryStatus,
  validateObjectId,
} from "../../middleware/validation.ts";

const router = express.Router();

// Public: contact form submissions
router.post("/", inquiryLimiter, validateInquiry, inquiryController.createInquiry);

// Staff inbox
router.use(limiter, authenticateToken, authorize("admin", "agent"));

router.get("/", validateInquiryQuery, inquiryController.getInquiries);
router.patch(
  "/:id/status",
  validateObjectId("id"),
  validateInquiryStatus,
  inquiryController.updateInquiryStatus
);

export default router;
