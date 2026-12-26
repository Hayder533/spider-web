const express = require('express');
const router = express.Router();
const tasksController = require('../controllers/tasks.controller');

// GET /api/tasks - Get all scraping tasks
router.get('/', tasksController.getTasks);

// POST /api/tasks - Create/trigger a new scraping task
router.post('/', tasksController.createTask);

// GET /api/tasks/:id - Get scraping task by ID
router.get('/:id', tasksController.getTaskById);

// POST /api/tasks/:id/cancel - Cancel a scraping task
router.post('/:id/cancel', tasksController.cancelTask);

module.exports = router;
