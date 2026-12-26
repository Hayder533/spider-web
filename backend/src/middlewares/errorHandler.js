const logger = require('../utils/logger');

/**
 * Express error handling middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const errorHandler = (err, req, res, next) => {
  // Set status code - default to 500 if not set or if still 200
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  // Log the error
  logger.error(`${err.message}`, {
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip
  });

  // Send JSON error response
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = errorHandler;
