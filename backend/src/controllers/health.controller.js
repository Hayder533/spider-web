const logger = require('../utils/logger');

/**
 * Health check controller
 * Returns system status, uptime, and timestamp
 */
const getHealth = (req, res) => {
  try {
    const healthData = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      memoryUsage: process.memoryUsage(),
    };

    logger.debug('Health check requested', healthData);
    return res.status(200).json(healthData);
  } catch (error) {
    logger.error('Health check failed', { error: error.message });
    return res.status(500).json({
      status: 'error',
      message: 'Health check failed',
      timestamp: new Date().toISOString(),
    });
  }
};

module.exports = {
  getHealth,
};
