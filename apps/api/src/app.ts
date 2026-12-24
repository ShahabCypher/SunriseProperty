import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

// Import middleware
import { corsOptions, helmetOptions, sanitizeInput } from "./middleware/security.ts";
import { globalErrorHandler, notFound } from "./middleware/errorHandler.ts";
import { ensureUploadsDir } from "./middleware/upload.ts";

// Import routes
import appRoutes from "./modules/app.routes.ts";

const app = express();
// Proxies in front of the app: 1 for the host's own, 2 when the frontend also proxies /api (Vercel rewrite)
app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS) || 1);

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
ensureUploadsDir();

// Security middleware
app.use(helmet(helmetOptions));
app.use(cors(corsOptions));
// API answers are data, not pages: keep them out of search results
app.use((_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

// Serve static files (uploaded images)
app.use("/api/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// Body parsing middleware (must run before sanitizeInput)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(sanitizeInput);

// API routes
app.use("/api", appRoutes);

// Handle unhandled routes
app.use(notFound);

// Global error handler
app.use(globalErrorHandler);

export default app;
