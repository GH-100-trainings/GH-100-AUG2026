import { config } from '../config.js';

const { baseUrl, apiVersion, subscriptionKey } = config.azureMaps;

async function callAzureMaps(path, params) {
  const url = new URL(`${baseUrl}${path}`);
  url.searchParams.set('api-version', apiVersion);
  url.searchParams.set('subscription-key', subscriptionKey);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Azure Maps request failed (${response.status} ${response.statusText}): ${body}`
    );
  }
  return response.json();
}

// Pure parsers are exported separately so they can be unit tested without network access.
export function parseGeocodeResponse(data, query) {
  const result = data?.results?.[0];
  if (!result) {
    throw new Error(`No coordinates found for query: ${query}`);
  }

  return {
    latitude: result.position.lat,
    longitude: result.position.lon,
    address: result.address?.freeformAddress,
  };
}

export function parseCurrentWeather(data) {
  const current = data?.results?.[0];
  if (!current) {
    throw new Error('No current weather data in response.');
  }

  return {
    phrase: current.phrase,
    iconCode: current.iconCode,
    temperature: current.temperature,
    realFeelTemperature: current.realFeelTemperature,
    relativeHumidity: current.relativeHumidity,
    wind: current.wind,
    observedAt: current.dateTime,
  };
}

export function parseDailyForecast(data) {
  const today = data?.forecasts?.[0];
  if (!today) {
    throw new Error('No forecast data in response.');
  }

  return {
    date: today.date,
    minTemperature: today.temperature?.minimum,
    maxTemperature: today.temperature?.maximum,
    day: {
      iconCode: today.day?.iconCode,
      phrase: today.day?.iconPhrase,
      precipitationProbability: today.day?.precipitationProbability,
    },
    night: {
      iconCode: today.night?.iconCode,
      phrase: today.night?.iconPhrase,
      precipitationProbability: today.night?.precipitationProbability,
    },
    summary: data.summary?.phrase,
  };
}

// Resolve a free-form location query to coordinates via the Azure Maps Search API.
export async function geocode(query) {
  const data = await callAzureMaps('/search/address/json', {
    query,
    limit: 1,
  });

  return parseGeocodeResponse(data, query);
}

// Fetch current weather conditions for the given coordinates.
export async function getCurrentWeather({ latitude, longitude }) {
  const data = await callAzureMaps('/weather/currentConditions/json', {
    query: `${latitude},${longitude}`,
  });

  return parseCurrentWeather(data);
}

// Fetch today's daily forecast (min/max temperature and summary) for coordinates.
export async function getDailyForecast({ latitude, longitude }) {
  const data = await callAzureMaps('/weather/forecast/daily/json', {
    query: `${latitude},${longitude}`,
    duration: 1,
  });

  return parseDailyForecast(data);
}
