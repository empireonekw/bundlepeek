import crypto from 'crypto';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { optionalAuth } from '../middleware/auth';
import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { HttpError } from '../utils/HttpError';
import { createCheckoutForm, payfastEnabled } from '../utils/payfast';

const router = Router();

export const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
] as const;

/** Accepts 03001234567, 0300-1234567, +92 300 1234567 → returns 03001234567 */
const pkMobile = z
  .string()
  .transform((s) => s.replace(/[\s-]/g, '').replace(/^\+92/, '0').replace(/^92(?=3)/, '0'))
  .pipe(z.string().regex(/^03\d{9}$/, 'Enter a valid Pakistani mobile number, e.g. 0300 1234567'));

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid product id'),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1, 'Your cart is empty')
    .max(50),
  customer: z.object({
    name: z.string().trim().min(2).max(100),
    email: z.email().max(200),
    phone: pkMobile,
  }),
  address: z.object({
    line1: z.string().trim().min(5, 'Please enter your full street address').max(200),
    line2: z.string().trim().max(200).optional(),
    city: z.string().trim().min(2).max(80),
    province: z.enum(PROVINCES),
    postalCode: z.string().trim().regex(/^\d{5}$/, 'Postal code must be 5 digits').optional().or(z.literal('')),
  }),
  acceptTerms: z.literal(true, { error: 'Please accept the Terms and Refund Policy' }),
});

export function shippingFor(subtotal: number): number {
  return subtotal >= env.FREE_SHIPPING_THRESHOLD_CENTS ? 0 : env.SHIPPING_FLAT_CENTS;
}

/**
 * Creates a pending order and returns the PayFast hosted-checkout form.
 * Prices are ALWAYS read from the database — never trust prices sent by the browser.
 */
router.post('/session', optionalAuth, async (req, res) => {
  if (!payfastEnabled()) {
    throw new HttpError(503, 'Online payments are not configured yet. Add your PayFast credentials to server/.env');
  }
  const body = checkoutSchema.parse(req.body);

  const qty = new Map<string, number>();
  for (const i of body.items) qty.set(i.productId, Math.min(20, (qty.get(i.productId) ?? 0) + i.quantity));

  const products = await Product.find({ _id: { $in: [...qty.keys()] }, active: true }).lean();
  if (products.length !== qty.size) throw new HttpError(400, 'Some items in your cart are no longer available');

  const items = products.map((p) => {
    const quantity = qty.get(String(p._id))!;
    if (p.stock < quantity) throw new HttpError(400, `Only ${p.stock} left of "${p.name}"`);
    return { product: p._id, name: p.name, price: p.price, quantity, image: p.images[0] };
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = shippingFor(subtotal);

  const order = await Order.create({
    user: req.user?.id,
    email: body.customer.email.toLowerCase(),
    phone: body.customer.phone,
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    currency: env.CURRENCY,
    status: 'pending',
    shippingAddress: { name: body.customer.name, ...body.address, country: 'Pakistan' },
    accessToken: crypto.randomBytes(24).toString('hex'),
  });

  const form = await createCheckoutForm({
    basketId: order.id,
    amountPaisa: order.total,
    description: `${env.PAYFAST_MERCHANT_NAME} order ${order.id.slice(-8).toUpperCase()}`,
    customerEmail: body.customer.email,
    customerMobile: body.customer.phone,
  });
  res.json(form);
});

export default router;
