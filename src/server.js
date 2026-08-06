import express from 'express';
import { config } from './config.js';
import { weatherRouter } from './routes/weather.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', weatherRouter);

app.listen(config.port, () => {
  console.log(`Backend listening on http://localhost:${config.port}`);
});
