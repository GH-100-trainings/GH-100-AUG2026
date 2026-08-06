import 'dotenv/config';

const azureMapsKey = process.env.AZURE_MAPS_KEY;

if (!azureMapsKey) {
  throw new Error(
    'AZURE_MAPS_KEY is not set. Copy .env.example to .env and provide a valid Azure Maps key.'
  );
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  azureMaps: {
    subscriptionKey: azureMapsKey,
    baseUrl: 'https://atlas.microsoft.com',
    apiVersion: '1.0',
  },
};
