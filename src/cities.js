// Reference data for the cities the demo backend supports (Australia, Singapore,
// and India). Coordinates are used to display the city location on a map in the
// frontend, and the `query` string is what we send to the Azure Maps Search API
// to resolve coordinates for weather.
export const supportedCities = [
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    countryCode: 'AU',
    flag: '🇦🇺',
    coordinates: { latitude: -33.8688, longitude: 151.2093 },
    timezone: 'Australia/Sydney',
    query: 'Sydney, NSW, Australia',
  },
  {
    id: 'melbourne',
    city: 'Melbourne',
    country: 'Australia',
    countryCode: 'AU',
    flag: '🇦🇺',
    coordinates: { latitude: -37.8136, longitude: 144.9631 },
    timezone: 'Australia/Melbourne',
    query: 'Melbourne, VIC, Australia',
  },
  {
    id: 'singapore',
    city: 'Singapore',
    country: 'Singapore',
    countryCode: 'SG',
    flag: '🇸🇬',
    coordinates: { latitude: 1.3521, longitude: 103.8198 },
    timezone: 'Asia/Singapore',
    query: 'Singapore',
  },
  {
    id: 'new-delhi',
    city: 'New Delhi',
    country: 'India',
    countryCode: 'IN',
    flag: '🇮🇳',
    coordinates: { latitude: 28.6139, longitude: 77.209 },
    timezone: 'Asia/Kolkata',
    query: 'New Delhi, India',
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    country: 'India',
    countryCode: 'IN',
    flag: '🇮🇳',
    coordinates: { latitude: 19.076, longitude: 72.8777 },
    timezone: 'Asia/Kolkata',
    query: 'Mumbai, Maharashtra, India',
  },
];

const normalize = (value) => String(value ?? '').trim().toLowerCase();

// Find a supported city by its city and country names (case-insensitive).
// The city can be matched by its display name or its id.
export function findCity({ city, country }) {
  const cityName = normalize(city);
  const countryName = normalize(country);

  return supportedCities.find((entry) => {
    const cityMatches = normalize(entry.city) === cityName || entry.id === cityName;
    const countryMatches =
      normalize(entry.country) === countryName ||
      normalize(entry.countryCode) === countryName;
    return cityMatches && countryMatches;
  });
}
