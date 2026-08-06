import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  weatherEmoji,
  formatTemperature,
  groupByCountry,
} from '../public/format.js';

describe('weatherEmoji', () => {
  test('maps known Azure Maps icon codes to an emoji', () => {
    assert.equal(weatherEmoji(1), '☀️');
    assert.equal(weatherEmoji(18), '🌧️');
    assert.equal(weatherEmoji(22), '❄️');
  });

  test('falls back for an unknown icon code', () => {
    assert.equal(weatherEmoji(999), '🌡️');
    assert.equal(weatherEmoji(undefined), '🌡️');
  });
});

describe('formatTemperature', () => {
  test('rounds and appends the unit', () => {
    assert.equal(formatTemperature({ value: 17.7, unit: 'C' }), '18°C');
    assert.equal(formatTemperature({ value: -3.2, unit: 'C' }), '-3°C');
  });

  test('handles missing data', () => {
    assert.equal(formatTemperature(null), '—');
    assert.equal(formatTemperature({}), '—');
  });
});

describe('groupByCountry', () => {
  const cities = [
    { id: 'sydney', city: 'Sydney', country: 'Australia', countryCode: 'AU' },
    { id: 'singapore', city: 'Singapore', country: 'Singapore', countryCode: 'SG' },
    { id: 'melbourne', city: 'Melbourne', country: 'Australia', countryCode: 'AU' },
  ];

  test('groups cities under their country in first-seen order', () => {
    const groups = groupByCountry(cities);
    assert.equal(groups.length, 2);
    assert.deepEqual(
      groups.map((g) => g.country),
      ['Australia', 'Singapore']
    );
    assert.deepEqual(
      groups[0].cities.map((c) => c.city),
      ['Sydney', 'Melbourne']
    );
  });

  test('keeps the country code needed for the flag image', () => {
    assert.equal(groupByCountry(cities)[1].countryCode, 'SG');
  });

  test('returns nothing for an empty list', () => {
    assert.deepEqual(groupByCountry([]), []);
  });
});
