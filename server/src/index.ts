import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { seedIfEmpty } from './seed';
import { payfastEnabled } from './utils/payfast';

async function main() {
  await connectDB();
  await seedIfEmpty();
  // HOST=127.0.0.1 on the server (set by ecosystem.config.cjs): only nginx reaches the app, never the internet directly.
  const app = createApp();
  const ready = () => {
    console.log(`🚀 API running on http://${process.env.HOST || 'localhost'}:${env.PORT}`);
    if (!payfastEnabled()) console.log('💳 PayFast not configured — add PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY to server/.env');
    else console.log(`💳 PayFast mode: ${env.PAYFAST_MODE}${env.PAYFAST_MODE === 'mock' ? ' (fake gateway, no real payments)' : ''}`);
  };
  if (process.env.HOST) app.listen(env.PORT, process.env.HOST, ready);
  else app.listen(env.PORT, ready);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
