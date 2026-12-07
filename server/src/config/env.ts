import 'dotenv/config';

const isProd = process.env.NODE_ENV === 'production';

function jwtSecret(): string {
  const s = process.env.JWT_SECRET;
  if (s && s.length >= 32) return s;
  if (isProd) throw new Error('JWT_SECRET must be set (32+ chars) in production');
  return 'dev-only-insecure-secret-change-me-before-deploying!!';
}

type PayFastMode = 'mock' | 'sandbox' | 'live';
function payfastMode(): PayFastMode {
  const m = (process.env.PAYFAST_MODE ?? 'mock').toLowerCase();
  if (m !== 'mock' && m !== 'sandbox' && m !== 'live') throw new Error('PAYFAST_MODE must be mock, sandbox or live');
  if (m === 'mock' && isProd) throw new Error('PAYFAST_MODE=mock is not allowed in production');
  return m;
}

export const env = {
  isProd,
  PORT: Number(process.env.PORT ?? 5050),
  CLIENT_URL: (process.env.CLIENT_URL ?? 'http://localhost:5173').replace(/\/$/, ''),
  MONGO_URI: process.env.MONGO_URI ?? '',
  JWT_SECRET: jwtSecret(),
  ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? '',
  PAYFAST_MODE: payfastMode(),
  PAYFAST_MERCHANT_ID: process.env.PAYFAST_MERCHANT_ID ?? '',
  PAYFAST_SECURED_KEY: process.env.PAYFAST_SECURED_KEY ?? '',
  PAYFAST_MERCHANT_NAME: process.env.PAYFAST_MERCHANT_NAME ?? 'BundlePeak',
  PAYFAST_SANDBOX_URL: (process.env.PAYFAST_SANDBOX_URL ?? 'https://ipguat.apps.net.pk/Ecommerce/api/Transaction').replace(/\/$/, ''),
  PAYFAST_LIVE_URL: (process.env.PAYFAST_LIVE_URL ?? 'https://ipg1.apps.net.pk/Ecommerce/api/Transaction').replace(/\/$/, ''),
  CURRENCY: (process.env.CURRENCY ?? 'PKR').toUpperCase(),
  SHIPPING_FLAT_CENTS: Number(process.env.SHIPPING_FLAT_CENTS ?? 25000),
  FREE_SHIPPING_THRESHOLD_CENTS: Number(process.env.FREE_SHIPPING_THRESHOLD_CENTS ?? 500000),
};
