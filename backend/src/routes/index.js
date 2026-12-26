const express = require('express');
const router = express.Router();

const eventsRoutes = require('./events.routes');
const sourcesRoutes = require('./sources.routes');
const tasksRoutes = require('./tasks.routes');
// Assuming health controller exists or is handled,
// if health route is needed, typically:
// const healthController = require('../controllers/health.controller');
// router.get('/health', healthController.check);

router.use('/events', eventsRoutes);
router.use('/sources', sourcesRoutes);
router.use('/tasks', tasksRoutes);

module.exports = router;
