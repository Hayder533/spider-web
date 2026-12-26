const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/events.controller');

// GET /api/events - Retrieve all events with filters, search, and pagination
router.get('/', eventsController.getEvents);

// GET /api/events/calendar - Retrieve events formatted for calendar view
router.get('/calendar', eventsController.getCalendarEvents);

// GET /api/events/:id - Retrieve a single event by ID
router.get('/:id', eventsController.getEventById);

// POST /api/events - Create a new event
router.post('/', eventsController.createEvent);

// PUT /api/events/:id - Update an existing event
router.put('/:id', eventsController.updateEvent);

// DELETE /api/events/:id - Delete an event
router.delete('/:id', eventsController.deleteEvent);

module.exports = router;
