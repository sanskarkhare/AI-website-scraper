import { Router } from 'express';
import { db } from '../db/index.js';
import { tasks } from '../db/schema.js';
import { scraperQueue } from '../queue/scraperQueue.js';
import { eq } from 'drizzle-orm';

const router = Router();

// Submit a new task
router.post('/', async (req, res) => {
    const { url, question } = req.body;

    if (!url || !question) {
        return res.status(400).json({ error: 'URL and question are required' });
    }

    try {
        const [task] = await db.insert(tasks).values({
            url,
            question,
            status: 'pending',
        }).returning();

        await scraperQueue.add('scrape-task', {
            taskId: task.id,
            url,
            question,
        });

        res.status(201).json({ taskId: task.id });
    } catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({ error: 'Failed to create task' });
    }
});

// Get task status and result
router.get('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const [task] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        res.json(task);
    } catch (error) {
        console.error('Error fetching task status:', error);
        res.status(500).json({ error: 'Failed to fetch task status' });
    }
});

export default router;
