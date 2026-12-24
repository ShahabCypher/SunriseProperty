import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import User, { type UserRole } from "../modules/users/users.model.ts";

type TokenPayload = JwtPayload & { userId: string };

// Verify JWT token
export const authenticateToken: RequestHandler = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;

    // Check if user still exists
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "User not found or inactive",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    const { name } = error as Error;
    if (name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    if (name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Check if user has required roles
export const authorize = (...roles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!roles.includes(req.user.role as UserRole)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    next();
  };
};

// Sign-in is optional, but a token that is sent must be valid: an expired one gets a 401, so the
// client refreshes it instead of being answered as a visitor
export const optionalAuth: RequestHandler = (req, res, next) =>
  req.headers.authorization ? authenticateToken(req, res, next) : next();

// Off-market listings are drafts, so only staff may ask for a list that includes them
export const staffOnlyDrafts: RequestHandler = (req, res, next) => {
  const status = String(req.params.status ?? req.query.status);
  if (status !== "all" && status !== "off-market") return next();
  return authenticateToken(req, res, (error) =>
    error ? next(error) : authorize("admin", "agent")(req, res, next),
  );
};
