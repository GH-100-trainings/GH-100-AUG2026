// Pure presentation helpers, kept separate from DOM code so they can be unit tested.

// Azure Maps weather iconCode (1-44) mapped to a single weather emoji.
export const ICON_EMOJI = {
  1: '☀️', 2: '☀️', 3: '⛅', 4: '⛅', 5: '🌤️',
  6: '☁️', 7: '☁️', 8: '☁️', 11: '🌫️', 12: '🌦️',
  13: '🌦️', 14: '🌦️', 15: '⛈️', 16: '⛈️', 17: '⛈️',
  18: '🌧️', 19: '🌨️', 20: '🌨️', 21: '🌨️', 22: '❄️',
  23: '❄️', 24: '🧊', 25: '🌨️', 26: '🌧️', 29: '🌨️',
  30: '🥵', 31: '🥶', 32: '💨', 33: '🌙', 34: '🌙',
  35: '☁️', 36: '☁️', 37: '🌙', 38: '☁️', 39: '🌦️',
  40: '🌦️', 41: '⛈️', 42: '⛈️', 43: '🌨️', 44: '❄️',
};

export function weatherEmoji(iconCode) {
  return ICON_EMOJI[iconCode] ?? '🌡️';
}

export function formatTemperature(temperature) {
  if (!temperature || temperature.value == null) return '—';
  const unit = temperature.unit ?? 'C';
  return `${Math.round(temperature.value)}°${unit}`;
}

// Group the flat city list into { country, countryCode, cities: [] }.
export function groupByCountry(cities) {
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
