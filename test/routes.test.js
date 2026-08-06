import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => server?.close());

describe('GET /health', () => {
  test('reports ok', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { status: 'ok' });
  });
});

describe('GET /api/cities', () => {
  test('returns the supported cities grouped-ready payload', async () => {
    const res = await fetch(`${baseUrl}/api/cities`);
    assert.equal(res.status, 200);

    const cities = await res.json();
    assert.ok(Array.isArray(cities));

    const countries = new Set(cities.map((c) => c.country));
    assert.deepEqual([...countries].sort(), ['Australia', 'India', 'Singapore']);

    for (const city of cities) {
      assert.ok(city.id, 'city has an id');
      assert.ok(city.countryCode, 'city has a country code for the flag');
    }
  });
});

// These validation paths must not reach Azure Maps, so no key or network is required.
describe('GET /api/weather validation', () => {
  test('rejects a request with no query parameters', async () => {
    const res = await fetch(`${baseUrl}/api/weather`);
    assert.equal(res.status, 400);
    assert.match((await res.json()).error, /required/);
  });

  test('rejects a request missing the country', async () => {
    const res = await fetch(`${baseUrl}/api/weather?city=Sydney`);
    assert.equal(res.status, 400);
  });

  test('rejects an unsupported city', async () => {
    const res = await fetch(`${baseUrl}/api/weather?city=Atlantis&country=Nowhere`);
    assert.equal(res.status, 404);
    assert.match((await res.json()).error, /Unsupported city/);
  });
});

describe('GET /api/cities/:id/detail validation', () => {
  test('rejects an unknown city id', async () => {
    const res = await fetch(`${baseUrl}/api/cities/atlantis/detail`);
    assert.equal(res.status, 404);
    assert.match((await res.json()).error, /Unsupported city/);
  });
});
