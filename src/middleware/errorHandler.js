/**
 * Centralized Error Handling
 */

/**
 * Custom API Error class
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }

  static badRequest(message) {
    return new ApiError(400, message);
  }

  static notFound(message = "Resource not found") {
    return new ApiError(404, message);
  }

  static internal(message = "Internal server error") {
    return new ApiError(500, message);
  }
}

/**
 * Async handler wrapper - eliminates try/catch in controllers
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Global error handler middleware
 */
export const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.message}`);

  // API Error (expected)
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  // Multer file upload errors
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      error: "File too large (max 100MB)",
    });
  }

  if (err.message?.includes("Unsupported file type")) {
    return res.status(400).json({
      error: err.message,
    });
  }

  // Unexpected error
  res.status(500).json({
    error: "Something went wrong",
  });
};

/**
 * 404 handler
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: "Route not found" });
};

