import 'dotenv/config';

const subscriptionKey = process.env.AZURE_MAPS_SUBSCRIPTION_KEY;

if (!subscriptionKey) {
  throw new Error(
    'AZURE_MAPS_SUBSCRIPTION_KEY is not set. Copy .env.example to .env and provide a valid Azure Maps key.'
  );
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  azureMaps: {
    subscriptionKey,
    baseUrl: 'https://atlas.microsoft.com',
    apiVersion: '1.0',
  },
};
