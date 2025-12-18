import { Worker } from 'bullmq';
import { db } from '../db/index.js';
import { tasks } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { chromium } from 'playwright';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
import { SCRAPER_QUEUE_NAME } from '../queue/scraperQueue.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');

const worker = new Worker(
    SCRAPER_QUEUE_NAME,
    async (job) => {
        const { taskId, url, question } = job.data;

        console.log(`Processing job ${job.id} for task ${taskId}`);

        try {
            // Update status to processing
            await db.update(tasks)
                .set({ status: 'processing', updatedAt: new Date() })
                .where(eq(tasks.id, taskId));

            // 1. Scrape the website
            const browser = await chromium.launch({ headless: true });
            const context = await browser.newContext();
            const page = await context.newPage();

            await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

            // Extract main content (simplified: get all text from body)
            const scrapedContent = await page.innerText('body');
            await browser.close();

            // Update task with scraped content
            await db.update(tasks)
                .set({ scrapedContent, updatedAt: new Date() })
                .where(eq(tasks.id, taskId));

            // 2. Send to Gemini AI
            const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
            const model = genAI.getGenerativeModel({ model: modelName });


            const prompt = `
        You are an assistant that answers questions based on the content of a website.
        
        Website Content:
        """
        ${scrapedContent.substring(0, 30000)} // Limiting to avoid token limits
        """
        
        Question: ${question}
        
        Answer the question accurately based ONLY on the provided content. If the information is not present, say so.
      `;

            const result = await model.generateContent(prompt);
            const aiAnswer = result.response.text();

            // 3. Update task with final answer and completed status
            await db.update(tasks)
                .set({
                    aiAnswer,
                    status: 'completed',
                    updatedAt: new Date()
                })
                .where(eq(tasks.id, taskId));

            console.log(`Successfully completed task ${taskId}`);
        } catch (error: any) {
            console.error(`Error processing task ${taskId}:`, error);

            await db.update(tasks)
                .set({
                    status: 'failed',
                    error: error.message,
                    updatedAt: new Date()
                })
                .where(eq(tasks.id, taskId));

            throw error;
        }
    },
    {
        connection: {
            host: redisUrl.hostname,
            port: parseInt(redisUrl.port),
        },
    }
);

worker.on('failed', (job, err) => {
    console.error(`${job?.id} has failed with ${err.message}`);
});
