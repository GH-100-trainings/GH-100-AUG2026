// Map Azure Maps weather iconCode (1-44) to a single weather emoji.
const ICON_EMOJI = {
  1: '☀️', 2: '☀️', 3: '⛅', 4: '⛅', 5: '🌤️',
  6: '☁️', 7: '☁️', 8: '☁️', 11: '🌫️', 12: '🌦️',
  13: '🌦️', 14: '🌦️', 15: '⛈️', 16: '⛈️', 17: '⛈️',
  18: '🌧️', 19: '🌨️', 20: '🌨️', 21: '🌨️', 22: '❄️',
  23: '❄️', 24: '🧊', 25: '🌨️', 26: '🌧️', 29: '🌨️',
  30: '🥵', 31: '🥶', 32: '💨', 33: '🌙', 34: '🌙',
  35: '☁️', 36: '☁️', 37: '🌙', 38: '☁️', 39: '🌦️',
  40: '🌦️', 41: '⛈️', 42: '⛈️', 43: '🌨️', 44: '❄️',
};

const statusEl = document.getElementById('status');
const dashboardEl = document.getElementById('countries');
const detailEl = document.getElementById('detail');

let citiesCache = null;
let mapInstance = null;
let tileLayer = null;

/* ---------- Theme ---------- */

const THEME_KEY = 'weather-dashboard-theme';

const TILE_URLS = {
  light: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
  dark: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
};

function currentTheme() {
  return document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-bs-theme', theme);
  localStorage.setItem(THEME_KEY, theme);

  const isDark = theme === 'dark';
  const toggle = document.getElementById('theme-toggle');
  document.getElementById('theme-icon').textContent = isDark ? '☀️' : '🌙';
  document.getElementById('theme-label').textContent = isDark ? 'Light' : 'Dark';
  toggle.setAttribute('aria-pressed', String(isDark));
  toggle.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} theme`);

  if (tileLayer) {
    tileLayer.setUrl(TILE_URLS[theme]);
  }
}

function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(stored ?? (prefersDark ? 'dark' : 'light'));

  document.getElementById('theme-toggle').addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });
}

function weatherEmoji(iconCode) {
  return ICON_EMOJI[iconCode] ?? '🌡️';
}

function formatTemperature(temperature) {
  if (!temperature || temperature.value == null) return '—';
  const unit = temperature.unit ?? 'C';
  return `${Math.round(temperature.value)}°${unit}`;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

function showStatus(message) {
  statusEl.innerHTML = message
    ? `<p class="text-dim mb-0">${message}</p>`
    : `<div class="spinner-border" role="status" aria-hidden="true"></div>
       <p class="mt-3 mb-0">Loading…</p>`;
  statusEl.classList.remove('d-none');
}

function hideStatus() {
  statusEl.classList.add('d-none');
}

async function loadCities() {
  if (!citiesCache) {
    citiesCache = await fetchJson('/api/cities');
  }
  return citiesCache;
}

// Flag images, not emoji: Windows renders regional-indicator emoji as letter pairs.
function flagImage(countryCode, country) {
  const code = String(countryCode).toLowerCase();
  return `<img class="country-flag" src="https://flagcdn.com/${code}.svg" alt="${country} flag" width="40" height="30" loading="lazy" />`;
}

// Group the flat city list into { country, countryCode, cities: [] }.
function groupByCountry(cities) {
  const groups = new Map();
  for (const city of cities) {
    if (!groups.has(city.country)) {
      groups.set(city.country, {
        country: city.country,
        countryCode: city.countryCode,
        cities: [],
      });
    }
    groups.get(city.country).cities.push(city);
  }
  return [...groups.values()];
}

function cityCard(city, weather, index) {
  const emoji = weather ? weatherEmoji(weather.iconCode) : '⚠️';
  const temp = weather ? formatTemperature(weather.temperature) : 'Unavailable';
  const phrase = weather?.phrase ?? 'No data';

  return `
    <div class="col-12 col-sm-6 col-lg-4">
      <a href="#/city/${city.id}" class="text-decoration-none text-reset d-block h-100">
        <div class="surface city-card fade-in h-100 p-4 d-flex align-items-center justify-content-between"
             style="animation-delay: ${index * 60}ms">
          <div>
            <h3 class="h5 mb-1">${city.city}</h3>
            <p class="text-dim small mb-3">${phrase}</p>
            <span class="temp-value">${temp}</span>
          </div>
          <span class="weather-emoji" role="img" aria-label="${phrase}">${emoji}</span>
        </div>
      </a>
    </div>`;
}

function countrySection(group, weatherByCity) {
  const cards = group.cities
    .map((city, index) => cityCard(city, weatherByCity.get(city.id), index))
    .join('');

  return `
    <section>
      <h2 class="country-title h4 d-flex align-items-center gap-3 mb-3">
        ${flagImage(group.countryCode, group.country)}
        ${group.country}
        <span class="badge rounded-pill surface text-dim fw-normal ms-1">
          ${group.cities.length} ${group.cities.length === 1 ? 'city' : 'cities'}
        </span>
      </h2>
      <div class="row g-3">${cards}</div>
    </section>`;
}

async function renderDashboard() {
  destroyMap();
  detailEl.classList.add('d-none');
  detailEl.innerHTML = '';
  dashboardEl.classList.remove('d-none');
  showStatus();

  try {
    const cities = await loadCities();

    // Weather comes from the backend only (no direct Azure Maps calls here).
    const weatherByCity = new Map();
    await Promise.all(
      cities.map(async (city) => {
        try {
          const params = new URLSearchParams({ city: city.city, country: city.country });
          const data = await fetchJson(`/api/weather?${params}`);
          weatherByCity.set(city.id, data.weather);
        } catch {
          weatherByCity.set(city.id, null);
        }
      })
    );

    dashboardEl.innerHTML = groupByCountry(cities)
      .map((group) => countrySection(group, weatherByCity))
      .join('');
    hideStatus();
  } catch (err) {
    console.error(err);
    showStatus('Failed to load weather data. Is the backend running?');
  }
}

/* ---------- Detail view ---------- */

function detailTile(label, value) {
  return `
    <div class="col-6 col-md-4">
      <div class="stat-tile">
        <div class="text-dim small mb-1">${label}</div>
        <div class="fs-5 fw-semibold">${value}</div>
      </div>
    </div>`;
}

function detailMarkup({ city, coordinates, weather, forecast }) {
  const emoji = weatherEmoji(weather.iconCode);
  const wind = weather.wind
    ? `${weather.wind.speed.value} ${weather.wind.speed.unit} ${weather.wind.direction.localizedDescription}`
    : '—';
  const rain =
    forecast.day?.precipitationProbability != null
      ? `${forecast.day.precipitationProbability}%`
      : '—';
  const humidity =
    weather.relativeHumidity != null ? `${weather.relativeHumidity}%` : '—';

  return `
    <a href="#/" class="btn btn-sm surface text-dim mb-4 px-3">&larr; Back to dashboard</a>

    <div class="surface fade-in p-4 p-md-5 mb-4">
      <div class="d-flex align-items-center gap-3 mb-4">
        ${flagImage(city.countryCode, city.country)}
        <div>
          <h2 class="h3 mb-0">${city.city}</h2>
          <div class="text-dim">${city.country}</div>
        </div>
        <span class="weather-emoji ms-auto" role="img" aria-label="${weather.phrase}">${emoji}</span>
      </div>

      <div class="d-flex align-items-baseline flex-wrap gap-3 mb-4">
        <span class="hero-temp">${formatTemperature(weather.temperature)}</span>
        <span class="fs-4 text-dim">${weather.phrase}</span>
      </div>

      <div class="row g-3">
        ${detailTile('Feels like', formatTemperature(weather.realFeelTemperature))}
        ${detailTile('Today&rsquo;s low', formatTemperature(forecast.minTemperature))}
        ${detailTile('Today&rsquo;s high', formatTemperature(forecast.maxTemperature))}
        ${detailTile('Humidity', humidity)}
        ${detailTile('Wind', wind)}
        ${detailTile('Chance of rain', rain)}
      </div>

      ${forecast.summary ? `<p class="text-dim mt-4 mb-0">${forecast.summary}</p>` : ''}
    </div>

    <div class="surface fade-in p-4 p-md-5" style="animation-delay: 90ms">
      <h3 class="h5 mb-3">Location</h3>
      <div id="map"></div>
      <p class="text-dim small mb-0 mt-3">
        ${coordinates.latitude.toFixed(4)}, ${coordinates.longitude.toFixed(4)}
      </p>
    </div>`;
}

function destroyMap() {
  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
    tileLayer = null;
  }
}

function renderMap({ city, coordinates }) {
  destroyMap();

  mapInstance = L.map('map').setView([coordinates.latitude, coordinates.longitude], 11);
  tileLayer = L.tileLayer(TILE_URLS[currentTheme()], {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  }).addTo(mapInstance);

  L.marker([coordinates.latitude, coordinates.longitude])
    .addTo(mapInstance)
    .bindPopup(`<strong>${city.city}</strong><br>${city.country}`)
    .openPopup();
}

async function renderDetail(cityId) {
  dashboardEl.classList.add('d-none');
  detailEl.classList.add('d-none');
  showStatus();

  try {
    const data = await fetchJson(`/api/cities/${encodeURIComponent(cityId)}/detail`);
    detailEl.innerHTML = detailMarkup(data);
    detailEl.classList.remove('d-none');
    hideStatus();
    renderMap(data);
  } catch (err) {
    console.error(err);
    showStatus('Failed to load city detail.');
  }
}

/* ---------- Routing ---------- */

function router() {
  const match = location.hash.match(/^#\/city\/(.+)$/);
  if (match) {
    renderDetail(decodeURIComponent(match[1]));
  } else {
    renderDashboard();
  }
}

window.addEventListener('hashchange', router);
initTheme();
router();
