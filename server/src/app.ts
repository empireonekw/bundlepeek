import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/error';
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import checkoutRoutes from './routes/checkout';
import orderRoutes from './routes/orders';
import contactRoutes from './routes/contact';
import payfastRoutes from './routes/payfast';
import { payfastEnabled } from './utils/payfast';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // correct client IPs behind Render/Railway/Heroku/Nginx
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'https:'],
          'connect-src': ["'self'"],
          'script-src': ["'self'"],
          'style-src': ["'self'", "'unsafe-inline'"],
          // Allow the checkout form to post to PayFast's hosted payment page
          'form-action': ["'self'", new URL(env.PAYFAST_LIVE_URL).origin, new URL(env.PAYFAST_SANDBOX_URL).origin],
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(cookieParser());

  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '50kb' })); // PayFast posts form data
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-8', legacyHeaders: false }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });
  app.get('/api/config', (_req, res) => {
    res.json({
      currency: env.CURRENCY,
      shippingFlat: env.SHIPPING_FLAT_CENTS,
      freeShippingThreshold: env.FREE_SHIPPING_THRESHOLD_CENTS,
      paymentsEnabled: payfastEnabled(),
      paymentMode: env.PAYFAST_MODE,
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/checkout', checkoutRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/payfast', payfastRoutes);
  app.use('/api', notFound);

  // Production: serve the built React app from the same origin
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1h', index: false }));
    app.use((req, res, next) => {
      if (req.method !== 'GET') return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
