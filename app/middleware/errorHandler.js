const errorHandler = (err, req, res, next) => {
  console.error("[Error]", err.message)

  // Joi Validation Error
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation Error",
      errors: err.details,
    })
  }

  // Mongoose Validation Error
  if (err.name === "MongooseError" || err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Database Validation Error",
      error: err.message,
    })
  }

  // JWT Error
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    })
  }

  // Default Error
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  })
}

module.exports = errorHandler
