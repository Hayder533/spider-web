const Event = require('../models/Event');
const logger = require('../utils/logger');

/**
 * GET /api/events - Retrieve all events with filters, search, and pagination
 * Query params:
 *   - page: page number (default: 1)
 *   - limit: items per page (default: 10)
 *   - country: filter by country
 *   - domain: filter by domain
 *   - search: text search in title, description, location
 */
const getEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      country,
      domain,
      search,
    } = req.query;

    const query = {};

    if (country) query.country = country;
    if (domain) query.domain = domain;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const [events, total] = await Promise.all([
      Event.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit, 10)),
      Event.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      data: events,
      pagination: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    logger.error('Error fetching events:', error);
    next(error);
  }
};

/**
 * GET /api/events/calendar - Retrieve events formatted for calendar view
 */
const getCalendarEvents = async (req, res, next) => {
  try {
    const events = await Event.find()
      .select('title date location country domain sourceUrl')
      .sort({ date: 1 });

    return res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    logger.error('Error fetching calendar events:', error);
    next(error);
  }
};

/**
 * GET /api/events/:id - Retrieve a single event by ID
 */
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    logger.error('Error fetching event:', error);
    next(error);
  }
};

/**
 * POST /api/events - Create a new event
 */
const createEvent = async (req, res, next) => {
  try {
    const event = new Event(req.body);
    await event.save();

    return res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    logger.error('Error creating event:', error);
    next(error);
  }
};

/**
 * PUT /api/events/:id - Update an existing event
 */
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    logger.error('Error updating event:', error);
    next(error);
  }
};

/**
 * DELETE /api/events/:id - Delete an event
 */
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: 'Event not found',
      });
    }
    return res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    logger.error('Error deleting event:', error);
    next(error);
  }
};

module.exports = {
  getEvents,
  getCalendarEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};