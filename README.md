# GH-100-AUG2026
a repo for GH-100 training and it's for nodeJS app for frontend backend + integrations.

## Backend

Node.js/Express backend that integrates the Azure Maps Search (geocoding) and
Weather APIs for a small set of supported cities.

### Setup

1. Copy `.env.example` to `.env` and set your Azure Maps key:

   ```bash
   cp .env.example .env
   # then edit .env and set AZURE_MAPS_KEY=<your-key>
   ```

   The app **fails fast at startup** if `AZURE_MAPS_KEY` is not set.

2. Install dependencies and start the server:

   ```bash
   npm install
   npm start
   ```

### API

- `GET /health` — health check.
- `GET /api/cities` — reference data (flag, coordinates, timezone) for the
  supported cities: Australia (Sydney), Singapore, and India (New Delhi). The
  coordinates let the frontend place the city location on a map.
- `GET /api/weather?city={city}&country={country}` — current weather for a
  supported city. `country` accepts the country name or ISO code (e.g. `AU`).
  - `400` if `city` or `country` is missing.
  - `404` if the city/country combination is not supported.
  - `502` if the upstream Azure Maps request fails.

### Tests

```bash
npm test
```
