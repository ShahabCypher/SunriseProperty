import express from "express";
import * as authController from "./auth.controller.ts";
import { authenticateToken } from "../../middleware/authMiddleware.ts";
import { authLimiter, refreshLimiter } from "../../middleware/security.ts";
import {
  validateUserRegistration,
  validateUserLogin,
  validatePasswordChange,
  validateRefreshToken,
} from "../../middleware/validation.ts";

const router = express.Router();

// Public routes
router.post(
  "/register",
  authLimiter,
  validateUserRegistration,
  authController.register
);
router.post("/login", authLimiter, validateUserLogin, authController.login);
router.post(
  "/refresh-token",
  refreshLimiter,
  validateRefreshToken,
  authController.refreshToken
);

// Protected routes (require authentication)
router.use(authenticateToken);

router.get("/me", authController.getMe);
router.get("/check", authController.checkAuth);
router.post("/logout", authController.logout);
router.post("/logout-all", authController.logoutAll);
router.post(
  "/change-password",
  validatePasswordChange,
  authController.changePassword
);

export default router;
