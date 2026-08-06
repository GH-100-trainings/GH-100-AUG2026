// Cities the demo backend supports. The query string is what we send to the
// Azure Maps Search API to resolve coordinates.
export const supportedCities = [
  { id: 'seattle', name: 'Seattle', query: 'Seattle, WA, USA' },
  { id: 'new-york', name: 'New York', query: 'New York, NY, USA' },
  { id: 'london', name: 'London', query: 'London, UK' },
  { id: 'tokyo', name: 'Tokyo', query: 'Tokyo, Japan' },
  { id: 'singapore', name: 'Singapore', query: 'Singapore' },
  { id: 'sydney', name: 'Sydney', query: 'Sydney, NSW, Australia' },
  { id: 'paris', name: 'Paris', query: 'Paris, France' },
];

export function findCity(id) {
  return supportedCities.find((city) => city.id === id.toLowerCase());
}
