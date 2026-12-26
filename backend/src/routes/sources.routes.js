const express = require('express');
const router = express.Router();
const sourcesController = require('../controllers/sources.controller');

// Routes for source management
router.get('/', sourcesController.getAllSources);
router.post('/', sourcesController.createSource);
router.get('/:id', sourcesController.getSourceById);
router.put('/:id', sourcesController.updateSource);
router.delete('/:id', sourcesController.deleteSource);

module.exports = router;
