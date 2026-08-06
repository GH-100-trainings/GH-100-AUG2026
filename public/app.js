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

function cityCard(city, weather) {
  const emoji = weather ? weatherEmoji(weather.iconCode) : '⚠️';
  const temp = weather ? formatTemperature(weather.temperature) : 'Unavailable';
  const phrase = weather?.phrase ?? 'No data';

  return `
    <div class="col-12 col-sm-6 col-lg-4">
      <div class="card city-card h-100 border-0 shadow-sm">
        <div class="card-body d-flex align-items-center justify-content-between">
          <div>
            <h3 class="h5 card-title mb-1">${city.city}</h3>
            <p class="text-secondary small mb-2">${phrase}</p>
            <span class="temp-value">${temp}</span>
          </div>
          <span class="weather-emoji" role="img" aria-label="${phrase}">${emoji}</span>
        </div>
      </div>
    </div>`;
}

function countrySection(group, weatherByCity) {
  const cards = group.cities
    .map((city) => cityCard(city, weatherByCity.get(city.id)))
    .join('');

  return `
    <section>
      <h2 class="h4 d-flex align-items-center gap-2 mb-3">
        ${flagImage(group.countryCode, group.country)}
        ${group.country}
      </h2>
      <div class="row g-3">${cards}</div>
    </section>`;
}

async function init() {
  const statusEl = document.getElementById('status');
  const containerEl = document.getElementById('countries');

  try {
    const cities = await fetchJson('/api/cities');

    // Fetch weather for every city from the backend only (no direct Azure calls).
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

    const html = groupByCountry(cities)
      .map((group) => countrySection(group, weatherByCity))
      .join('');

    containerEl.innerHTML = html;
    statusEl.classList.add('d-none');
  } catch (err) {
    console.error(err);
    statusEl.innerHTML =
      '<p class="text-danger mb-0">Failed to load weather data. Is the backend running?</p>';
  }
}

init();
