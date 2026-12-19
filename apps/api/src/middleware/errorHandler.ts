import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from "express";

// Custom error class
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Shape of the errors this handler inspects (mongoose, mongo driver, jwt)
type HandledError = Error & {
  statusCode?: number;
  status?: string;
  isOperational?: boolean;
  path?: string;
  value?: unknown;
  code?: number;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { message: string }>;
};

// No route uses wildcards, so every route param is a single string
type ParamsRequest = Request<Record<string, string>>;

// Async error handler wrapper
export const asyncHandler =
  (fn: (req: ParamsRequest, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req as ParamsRequest, res, next)).catch(next);
  };

// Handle different types of errors
const handleCastErrorDB = (err: HandledError) => {
  const message = `Invalid ${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

const handleDuplicateFieldsDB = (err: HandledError) => {
  const keyValue = err.keyValue || {};
  const field = Object.keys(keyValue)[0] || "field";
  const value = keyValue[field] ?? "";
  const message = `${
    field.charAt(0).toUpperCase() + field.slice(1)
  } '${value}' already exists`;
  return new AppError(message, 400);
};

const handleValidationErrorDB = (err: HandledError) => {
  const errors = Object.values(err.errors || {}).map((el) => el.message);
  const message = `Invalid input data: ${errors.join(". ")}`;
  return new AppError(message, 400);
};

const handleJWTError = () =>
  new AppError("Invalid token. Please log in again!", 401);

const handleJWTExpiredError = () =>
  new AppError("Your token has expired! Please log in again.", 401);

// Send error response in development
const sendErrorDev = (err: HandledError, res: Response) => {
  res.status(err.statusCode!).json({
    success: false,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

// Send error response in production
const sendErrorProd = (err: HandledError, res: Response) => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode!).json({
      success: false,
      message: err.message,
    });
  } else {
    // Programming or other unknown error: don't leak error details
    console.error("ERROR", err);

    res.status(500).json({
      success: false,
      message: "Something went wrong!",
    });
  }
};

// Global error handling middleware
export const globalErrorHandler: ErrorRequestHandler = (err: HandledError, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    sendErrorDev(err, res);
  } else {
    let error = err;

    // Handle specific types of errors (read non-enumerable Error properties directly)
    if (err.name === "CastError") error = handleCastErrorDB(err);
    else if (err.code === 11000) error = handleDuplicateFieldsDB(err);
    else if (err.name === "ValidationError") error = handleValidationErrorDB(err);
    else if (err.name === "JsonWebTokenError") error = handleJWTError();
    else if (err.name === "TokenExpiredError") error = handleJWTExpiredError();
    else if (err.message === "Not allowed by CORS") {
      error = new AppError("Not allowed by CORS", 403);
    }

    sendErrorProd(error, res);
  }
};

// Handle unhandled routes
export const notFound: RequestHandler = (req, res, next) => {
  const message = `Can't find ${req.originalUrl} on this server!`;
  next(new AppError(message, 404));
};
