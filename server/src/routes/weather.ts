import { Router } from 'express';
import { getLatestWeatherSnapshot, syncWeatherSnapshot } from '../services/weatherService';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const weather = await getLatestWeatherSnapshot();
    res.json(weather);
  } catch (error) {
    next(error);
  }
});

router.post('/sync', async (_req, res, next) => {
  try {
    const weather = await syncWeatherSnapshot();
    res.status(201).json(weather);
  } catch (error) {
    next(error);
  }
});

export default router;
