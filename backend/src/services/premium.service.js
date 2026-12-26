const Event = require('../models/Event');
const User = require('../models/User');
const QueueService = require('./queue.service');
const logger = require('../utils/logger');
const env = require('../config/env');

/**
 * Premium Service
 * Handles premium features, event export, and quota limits
 */

class PremiumService {
  constructor() {
    this.quotaLimits = {
      free: {
        maxEventsPerDay: 10,
        maxEventsTotal: 100,
        exportFormat: 'json',
      },
      premium: {
        maxEventsPerDay: 1000,
        maxEventsTotal: 10000,
        exportFormat: 'csv',
      },
    };
  }

  /**
   * Check if a user has premium subscription
   * @param {Object} user - User object
   * @returns {Boolean} - Whether user is premium
   */
  isPremiumUser(user) {
    if (!user) return false;
    return user.role === 'admin' || (user.subscription && user.subscription.status === 'active');
  }

  /**
   * Get user's quota limits based on subscription tier
   * @param {Object} user - User object
   * @returns {Object} - Quota limits
   */
  getQuotaLimits(user) {
    if (this.isPremiumUser(user)) {
      return this.quotaLimits.premium;
    }
    return this.quotaLimits.free;
  }

  /**
   * Check if user has exceeded their quota
   * @param {Object} user - User object
   * @param {Number} eventsCount - Number of events to check
   * @returns {Object} - Quota check result
   */
  checkQuota(user, eventsCount) {
    const limits = this.getQuotaLimits(user);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Count events created today for this user
    // Note: This is a simplified check - in production you'd track per-user events
    return {
      withinQuota: eventsCount <= limits.maxEventsPerDay,
      remaining: limits.maxEventsPerDay - eventsCount,
      limit: limits.maxEventsPerDay,
      tier: this.isPremiumUser(user) ? 'premium' : 'free',
    };
  }

  /**
   * Export events for a user with premium features
   * @param {Object} user - User object
   * @param {Object} filters - Optional query filters
   * @param {String} format - Export format (json or csv)
   * @returns {Promise<Object>} - Export result
   */
  async exportEvents(user, filters = {}, format = 'json') {
    if (!this.isPremiumUser(user)) {
      return {
        success: false,
        error: 'Premium subscription required for event export',
      };
    }

    const query = {};

    if (filters.country) query.country = filters.country;
    if (filters.domain) query.domain = filters.domain;
    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) query.date.$gte = new Date(filters.startDate);
      if (filters.endDate) query.date.$lte = new Date(filters.endDate);
    }
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { location: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const events = await Event.find(query)
      .sort({ date: 1 })
      .lean();

    if (format === 'csv') {
      const csvData = this.convertToCsv(events);
      return {
        success: true,
        data: csvData,
        format: 'csv',
        count: events.length,
      };
    }

    return {
      success: true,
      data: events,
      format: 'json',
      count: events.length,
    };
  }

  /**
   * Convert events to CSV format
   * @param {Array} events - Array of event objects
   * @returns {String} - CSV string
   */
  convertToCsv(events) {
    if (!events || events.length === 0) {
      return '';
    }

    const headers = ['ID', 'Title', 'Date', 'Location', 'Country', 'Domain', 'Source URL'];
    const rows = [headers.join(',')];

    events.forEach((event) => {
      const row = [
        event._id,
        `"${event.title || ''}"`,
        event.date ? new Date(event.date).toISOString() : '',
        `"${event.location || ''}"`,
        `"${event.country || ''}"`,
        `"${event.domain || ''}"`,
        `"${event.sourceUrl || ''}"`,
      ];
      rows.push(row.join(','));
    });

    return rows.join('\n');
  }

  /**
   * Get user's event count and quota status
   * @param {Object} user - User object
   * @returns {Object} - Quota status
   */
  async getEventQuotaStatus(user) {
    const limits = this.getQuotaLimits(user);

    // Count total events for this user/session
    // In a real implementation, you'd track per-user event creation
    const totalEvents = await Event.countDocuments();

    return {
      totalEvents,
      maxPerDay: limits.maxEventsPerDay,
      maxTotal: limits.maxEventsTotal,
      remainingToday: limits.maxEventsPerDay - (totalEvents % limits.maxEventsPerDay),
      tier: this.isPremiumUser(user) ? 'premium' : 'free',
      isWithinQuota: totalEvents < limits.maxEventsTotal,
    };
  }

  /**
   * Schedule premium event export task
   * @param {Object} user - User object
   * @param {Object} filters - Export filters
   * @param {String} format - Export format
   * @returns {Object} - Task dispatch result
   */
  async scheduleExportTask(user, filters = {}, format = 'json') {
    if (!this.isPremiumUser(user)) {
      return {
        success: false,
        error: 'Premium subscription required to schedule export tasks',
      };
    }

    try {
      await QueueService.dispatchScrapeTask(
        'premium_export',
        null,
        { userId: user._id, filters, format }
      );

      return {
        success: true,
        message: 'Premium export task scheduled successfully',
      };
    } catch (error) {
      logger.error('Error scheduling premium export task:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Check if event can be exported by user
   * @param {Object} user - User object
   * @param {Object} event - Event object
   * @returns {Object} - Export eligibility result
   */
  canExportEvent(user, event) {
    if (!user) {
      return { canExport: false, reason: 'User not authenticated' };
    }

    if (!this.isPremiumUser(user)) {
      return { canExport: false, reason: 'Premium subscription required' };
    }

    // Premium users can export all events
    return { canExport: true, reason: 'Premium user' };
  }
}

module.exports = new PremiumService();