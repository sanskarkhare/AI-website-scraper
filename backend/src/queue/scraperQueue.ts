import { Queue } from 'bullmq';
import * as dotenv from 'dotenv';
dotenv.config();

const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');

export const SCRAPER_QUEUE_NAME = 'scraper-queue';

export const scraperQueue = new Queue(SCRAPER_QUEUE_NAME, {
    connection: {
        host: redisUrl.hostname,
        port: parseInt(redisUrl.port),
    },
});
