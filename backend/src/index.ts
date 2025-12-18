import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import taskRoutes from './routes/taskRoutes.js';
import './workers/scraperWorker.js'; // Import worker to start it

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use('/api/tasks', taskRoutes);

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
