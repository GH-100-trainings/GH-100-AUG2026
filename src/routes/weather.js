import { Router } from 'express';
import { supportedCities, findCity } from '../cities.js';
import { geocode, getCurrentWeather, getDailyForecast } from '../services/azureMaps.js';

export const weatherRouter = Router();

// List the supported cities with reference data (flags, coordinates, timezones)
// so the frontend can render selectors and place markers on the map.
weatherRouter.get('/cities', (_req, res) => {
  res.json(
    supportedCities.map(({ id, city, country, countryCode, flag, coordinates, timezone }) => ({
      id,
      city,
      country,
      countryCode,
      flag,
      coordinates,
      timezone,
    }))
  );
});

// Resolve a city to coordinates and fetch its current weather.
// Usage: GET /api/weather?city={city}&country={country}
// No caching - each request calls Azure Maps directly.
weatherRouter.get('/weather', async (req, res) => {
  const { city, country } = req.query;

  if (!city || !country) {
    return res.status(400).json({
      error: 'Both "city" and "country" query parameters are required.',
    });
  }

  const match = findCity({ city, country });
  if (!match) {
    return res.status(404).json({
      error: `Unsupported city/country: ${city}, ${country}`,
    });
  }

  try {
    const coordinates = await geocode(match.query);
    const weather = await getCurrentWeather(coordinates);
    res.json({
      city: {
        id: match.id,
        city: match.city,
        country: match.country,
        countryCode: match.countryCode,
        flag: match.flag,
        timezone: match.timezone,
      },
      coordinates,
      weather,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Failed to retrieve weather data.' });
  }
});

// Detail view data: coordinates for the map plus current conditions and today's forecast.
// Usage: GET /api/cities/{id}/detail
weatherRouter.get('/cities/:id/detail', async (req, res) => {
  const match = supportedCities.find((entry) => entry.id === req.params.id.toLowerCase());
  if (!match) {
    return res.status(404).json({ error: `Unsupported city: ${req.params.id}` });
  }

  try {
    const coordinates = await geocode(match.query);
    const [weather, forecast] = await Promise.all([
      getCurrentWeather(coordinates),
      getDailyForecast(coordinates),
    ]);

    res.json({
      city: {
        id: match.id,
        city: match.city,
        country: match.country,
        countryCode: match.countryCode,
        timezone: match.timezone,
      },
      coordinates,
      weather,
      forecast,
    });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Failed to retrieve city detail.' });
  }
});
