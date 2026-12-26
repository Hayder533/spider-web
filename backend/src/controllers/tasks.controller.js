const QueueService = require('../services/queue.service');
const ScrapeJob = require('../models/scrape-job.model');
const Source = require('../models/source.model');
const logger = require('../utils/logger');

class TasksController {
  /**
   * Trigger a new scraping task
   * @route POST /api/v1/tasks
   */
  async triggerTask(req, res, next) {
    try {
      const { sourceId, options } = req.body;

      if (!sourceId) {
        return res.status(400).json({
          success: false,
          error: 'Source ID is required'
        });
      }

      // Verify source exists
      const source = await Source.findById(sourceId);
      if (!source) {
        return res.status(404).json({
          success: false,
          error: 'Source not found'
        });
      }

      // Create job record in database
      const job = await ScrapeJob.create({
        sourceId,
        status: 'pending',
        options: options || {}
      });

      // Add task to queue
      await QueueService.addScrapeTask({
        jobId: job._id.toString(),
        sourceId: source._id.toString(),
        url: source.url,
        options: options || {}
      });

      job.status = 'queued';
      await job.save();

      logger.info(`Scrape task triggered successfully for source ${sourceId}, job ${job._id}`);

      return res.status(201).json({
        success: true,
        data: {
          jobId: job._id,
          status: job.status,
          sourceId: job.sourceId,
          createdAt: job.createdAt
        }
      });
    } catch (error) {
      logger.error('Error triggering scrape task:', error);
      next(error);
    }
  }

  /**
   * Get status of a specific scraping task
   * @route GET /api/v1/tasks/:id
   */
  async getTaskStatus(req, res, next) {
    try {
      const { id } = req.params;

      const job = await ScrapeJob.findById(id).populate('sourceId', 'name url');
      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Task/Job not found'
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          jobId: job._id,
          source: job.sourceId,
          status: job.status,
          result: job.result,
          error: job.error,
          createdAt: job.createdAt,
          updatedAt: job.updatedAt
        }
      });
    } catch (error) {
      logger.error(`Error fetching task status for ${req.params.id}:`, error);
      next(error);
    }
  }

  /**
   * List all scraping tasks with optional filtering & pagination
   * @route GET /api/v1/tasks
   */
  async listTasks(req, res, next) {
    try {
      const { page = 1, limit = 10, status, sourceId } = req.query;

      const query = {};
      if (status) query.status = status;
      if (sourceId) query.sourceId = sourceId;

      const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

      const [jobs, total] = await Promise.all([
        ScrapeJob.find(query)
          .populate('sourceId', 'name url')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit, 10)),
        ScrapeJob.countDocuments(query)
      ]);

      return res.status(200).json({
        success: true,
        data: jobs,
        pagination: {
          total,
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          pages: Math.ceil(total / parseInt(limit, 10))
        }
      });
    } catch (error) {
      logger.error('Error listing tasks:', error);
      next(error);
    }
  }

  /**
   * Cancel/Abort a pending or running task
   * @route DELETE /api/v1/tasks/:id
   */
  async cancelTask(req, res, next) {
    try {
      const { id } = req.params;

      const job = await ScrapeJob.findById(id);
      if (!job) {
        return res.status(404).json({
          success: false,
          error: 'Task/Job not found'
        });
      }

      if (['completed', 'failed', 'cancelled'].includes(job.status)) {
        return res.status(400).json({
          success: false,
          error: `Cannot cancel task that is already ${job.status}`
        });
      }

      job.status = 'cancelled';
      await job.save();

      // Optionally call QueueService to remove/cancel job in queue if supported
      if (typeof QueueService.cancelTask === 'function') {
        await QueueService.cancelTask(id);
      }

      logger.info(`Task ${id} cancelled successfully`);

      return res.status(200).json({
        success: true,
        data: {
          jobId: job._id,
          status: job.status
        }
      });
    } catch (error) {
      logger.error(`Error cancelling task ${req.params.id}:`, error);
      next(error);
    }
  }
}

module.exports = new TasksController();
