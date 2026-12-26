const { createClient } = require('redis');
const logger = require('../utils/logger');
const env = require('../config/env');

class QueueService {
    constructor() {
        this.client = createClient({
            url: env.REDIS_URL || 'redis://localhost:6379'
        });

        this.client.on('error', (err) => logger.error('Redis Client Error', err));
        this.isConnected = false;
    }

    async connect() {
        if (!this.isConnected) {
            try {
                await this.client.connect();
                this.isConnected = true;
                logger.info('Connected to Redis queue broker');
            } catch (error) {
                logger.error('Failed to connect to Redis queue broker:', error);
                throw error;
            }
        }
    }

    async dispatchScrapeTask(sourceId, scrapeJobId, options = {}) {
        try {
            await this.connect();

            const taskId = `task_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
            const taskPayload = {
                id: taskId,
                task: 'tasks.scrape_source',
                args: [sourceId, scrapeJobId],
                kwargs: options,
                retries: 0,
                eta: null
            };

            const queueName = env.CELERY_QUEUE_NAME || 'celery';

            await this.client.lPush(queueName, JSON.stringify({
                body: Buffer.from(JSON.stringify(taskPayload)).toString('base64'),
                'content-type': 'application/json',
                'content-encoding': 'utf-8',
                headers: {},
                properties: {
                    correlation_id: taskId,
                    reply_to: null,
                    delivery_mode: 2,
                    delivery_tag: taskId
                }
            }));

            logger.info(`Dispatched scrape task ${taskId} for source ${sourceId} to queue ${queueName}`);
            return { taskId, status: 'dispatched' };
        } catch (error) {
            logger.error(`Error dispatching scrape task for source ${sourceId}:`, error);
            throw error;
        }
    }

    async getTaskStatus(taskId) {
        try {
            await this.connect();
            const resultKey = `celery-task-meta-${taskId}`;
            const result = await this.client.get(resultKey);

            if (!result) {
                return { taskId, status: 'PENDING' };
            }

            return JSON.parse(result);
        } catch (error) {
            logger.error(`Error fetching task status for ${taskId}:`, error);
            throw error;
        }
    }
}

module.exports = new QueueService();
