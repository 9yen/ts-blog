import express from 'express';
import mongoose from 'mongoose';
import categoryRoutes from './routes/categories';
import postRoutes from './routes/posts';
import weatherRoutes from './routes/weather';
import { startDailyWeatherSync } from './services/weatherService';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blog';

app.use(express.json({ limit: '8mb' }));
app.use((_req, res, next) => {
  const allowedOrigins = new Set([
    process.env.CLIENT_ORIGIN,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:8080',
    'http://127.0.0.1:8080',
  ].filter(Boolean));
  const origin = _req.header('Origin');

  if (origin && allowedOrigins.has(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }

  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  next();
});

app.options('*', (_req, res) => {
  res.sendStatus(204);
});

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    startDailyWeatherSync();
  })
  .catch(err => console.error(err));

app.get('/', (req, res) => {
  res.send('Blog API');
});

app.use('/api/posts', postRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/weather', weatherRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
