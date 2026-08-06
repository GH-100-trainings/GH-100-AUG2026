import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { weatherRouter } from './routes/weather.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export const app = express();

app.use(express.json());
app.use(express.static(join(__dirname, '..', 'public')));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', weatherRouter);
