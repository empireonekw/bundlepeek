import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { seedIfEmpty } from './seed';
import { payfastEnabled } from './utils/payfast';

async function main() {
  await connectDB();
  await seedIfEmpty();
  createApp().listen(env.PORT, () => {
    console.log(`🚀 API running on http://localhost:${env.PORT}`);
    if (!payfastEnabled()) console.log('💳 PayFast not configured — add PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY to server/.env');
    else console.log(`💳 PayFast mode: ${env.PAYFAST_MODE}${env.PAYFAST_MODE === 'mock' ? ' (fake gateway, no real payments)' : ''}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
