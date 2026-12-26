const Source = require('../models/source.model');
const logger = require('../utils/logger');

// @desc    Get all sources
// @route   GET /api/sources
// @access  Private/Public
exports.getSources = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, status, type } = req.query;

    const query = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }
    if (type) {
      query.type = type;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sources = await Source.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Source.countDocuments(query);

    res.status(200).json({
      success: true,
      count: sources.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: sources
    });
  } catch (error) {
    logger.error(`Error getting sources: ${error.message}`);
    next(error);
  }
};

// @desc    Get single source
// @route   GET /api/sources/:id
// @access  Private/Public
exports.getSource = async (req, res, next) => {
  try {
    const source = await Source.findById(req.params.id);

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Source not found'
      });
    }

    res.status(200).json({
      success: true,
      data: source
    });
  } catch (error) {
    logger.error(`Error getting source ${req.params.id}: ${error.message}`);
    next(error);
  }
};

// @desc    Create new source
// @route   POST /api/sources
// @access  Private
exports.createSource = async (req, res, next) => {
  try {
    const source = await Source.create(req.body);

    logger.info(`Source created: ${source._id}`);

    res.status(201).json({
      success: true,
      data: source
    });
  } catch (error) {
    logger.error(`Error creating source: ${error.message}`);
    next(error);
  }
};

// @desc    Update source
// @route   PUT /api/sources/:id
// @access  Private
exports.updateSource = async (req, res, next) => {
  try {
    let source = await Source.findById(req.params.id);

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Source not found'
      });
    }

    source = await Source.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    logger.info(`Source updated: ${source._id}`);

    res.status(200).json({
      success: true,
      data: source
    });
  } catch (error) {
    logger.error(`Error updating source ${req.params.id}: ${error.message}`);
    next(error);
  }
};

// @desc    Delete source
// @route   DELETE /api/sources/:id
// @access  Private
exports.deleteSource = async (req, res, next) => {
  try {
    const source = await Source.findById(req.params.id);

    if (!source) {
      return res.status(404).json({
        success: false,
        error: 'Source not found'
      });
    }

    await source.deleteOne();

    logger.info(`Source deleted: ${req.params.id}`);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    logger.error(`Error deleting source ${req.params.id}: ${error.message}`);
    next(error);
  }
};
