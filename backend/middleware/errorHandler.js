/**
 * Handles requests to undefined API routes.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Centralized Express error handler.
 * Prevents internal stack traces from leaking in production responses.
 */
const errorHandler = (err, req, res, next) => {
  console.error('Unhandled error:', err.message);

  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      message: 'Payload too large. Please upload a smaller image (max 4 MB).',
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || 'Internal server error.',
  });
};

module.exports = { notFoundHandler, errorHandler };
