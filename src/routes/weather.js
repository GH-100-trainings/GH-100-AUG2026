import { Router } from 'express';
import { supportedCities, findCity } from '../cities.js';
import { geocode, getCurrentWeather } from '../services/azureMaps.js';

export const weatherRouter = Router();

// List the supported cities.
weatherRouter.get('/cities', (_req, res) => {
  res.json(
    supportedCities.map(({ id, name }) => ({ id, name }))
  );
});

// Resolve a city to coordinates and fetch its current weather.
// No caching - each request calls Azure Maps directly.
weatherRouter.get('/weather/:cityId', async (req, res) => {
  const city = findCity(req.params.cityId);
  if (!city) {
    return res.status(404).json({ error: `Unsupported city: ${req.params.cityId}` });
  }

  try {
    const coordinates = await geocode(city.query);
    const weather = await getCurrentWeather(coordinates);
    res.json({
      city: { id: city.id, name: city.name },
      coordinates,
      weather,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Failed to retrieve weather data.' });
  }
});
