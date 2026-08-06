import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseGeocodeResponse,
  parseCurrentWeather,
  parseDailyForecast,
} from '../src/services/azureMaps.js';

describe('geocoding parsing', () => {
  test('extracts coordinates from a search response', () => {
    const result = parseGeocodeResponse(
      {
        results: [
          {
            position: { lat: -33.8727635, lon: 151.2053446 },
            address: { freeformAddress: 'Sydney, NSW' },
          },
        ],
      },
      'Sydney, NSW, Australia'
    );

    assert.deepEqual(result, {
      latitude: -33.8727635,
      longitude: 151.2053446,
      address: 'Sydney, NSW',
    });
  });

  test('throws when no result is returned', () => {
    assert.throws(
      () => parseGeocodeResponse({ results: [] }, 'Nowhere'),
      /No coordinates found for query: Nowhere/
    );
  });
});

describe('current weather parsing', () => {
  test('maps the fields the frontend needs', () => {
    const weather = parseCurrentWeather({
      results: [
        {
          phrase: 'Hazy sunshine',
          iconCode: 5,
          temperature: { value: 17.7, unit: 'C' },
          realFeelTemperature: { value: 20.8, unit: 'C' },
          relativeHumidity: 40,
          wind: { speed: { value: 7, unit: 'km/h' } },
          dateTime: '2026-08-06T14:00:00+10:00',
        },
      ],
    });

    assert.equal(weather.phrase, 'Hazy sunshine');
    assert.equal(weather.iconCode, 5);
    assert.equal(weather.temperature.value, 17.7);
    assert.equal(weather.relativeHumidity, 40);
    assert.equal(weather.observedAt, '2026-08-06T14:00:00+10:00');
  });

  test('throws on an empty response', () => {
    assert.throws(() => parseCurrentWeather({ results: [] }), /No current weather data/);
  });
});

describe('daily forecast parsing', () => {
  test('extracts min/max temperature and summary', () => {
    const forecast = parseDailyForecast({
      forecasts: [
        {
          date: '2026-08-06T07:00:00+10:00',
          temperature: { minimum: { value: 6.2, unit: 'C' }, maximum: { value: 18.5, unit: 'C' } },
          day: { iconCode: 5, iconPhrase: 'Hazy sunshine', precipitationProbability: 1 },
          night: { iconCode: 34, iconPhrase: 'Mostly clear', precipitationProbability: 1 },
        },
      ],
      summary: { phrase: 'Rain Sunday morning' },
    });

    assert.equal(forecast.minTemperature.value, 6.2);
    assert.equal(forecast.maxTemperature.value, 18.5);
    assert.equal(forecast.day.phrase, 'Hazy sunshine');
    assert.equal(forecast.summary, 'Rain Sunday morning');
  });

  test('throws when forecasts are missing', () => {
    assert.throws(() => parseDailyForecast({}), /No forecast data/);
  });
});
