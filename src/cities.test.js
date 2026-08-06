import { test } from 'node:test';
import assert from 'node:assert/strict';
import { supportedCities, findCity } from './cities.js';

test('supportedCities covers Australia, Singapore and India with reference data', () => {
  const countries = [...new Set(supportedCities.map((c) => c.country))].sort();
  assert.deepEqual(countries, ['Australia', 'India', 'Singapore']);

  for (const entry of supportedCities) {
    assert.ok(entry.flag, `${entry.country} should have a flag`);
    assert.ok(entry.timezone, `${entry.country} should have a timezone`);
    assert.equal(typeof entry.coordinates.latitude, 'number');
    assert.equal(typeof entry.coordinates.longitude, 'number');
  }
});

test('findCity matches by city and country names case-insensitively', () => {
  const match = findCity({ city: 'sydney', country: 'australia' });
  assert.ok(match);
  assert.equal(match.id, 'sydney');
});

test('findCity matches by country code', () => {
  const match = findCity({ city: 'Singapore', country: 'SG' });
  assert.ok(match);
  assert.equal(match.country, 'Singapore');
});

test('findCity returns undefined for an unsupported city/country', () => {
  assert.equal(findCity({ city: 'London', country: 'United Kingdom' }), undefined);
  assert.equal(findCity({ city: 'Sydney', country: 'India' }), undefined);
});
