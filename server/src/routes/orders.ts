import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { Order, ORDER_STATUSES } from '../models/Order';
import { safeEqualHex } from '../utils/payfast';
import { HttpError } from '../utils/HttpError';

const router = Router();

router.get('/mine', requireAuth, async (req, res) => {
  const orders = await Order.find({ user: req.user!.id, status: { $ne: 'pending' } })
    .sort({ createdAt: -1 })
    .select('-payfastTransactionId -__v')
    .lean();
  res.json({ orders });
});

/** Order confirmation page. Guests prove ownership with the random token from the PayFast return redirect. */
router.get('/confirmation/:id', async (req, res) => {
  const q = z.object({ id: z.string().regex(/^[a-f0-9]{24}$/i), t: z.string().regex(/^[a-f0-9]{48}$/i) }).safeParse({
    id: req.params.id,
    t: req.query.t,
  });
  if (!q.success) throw new HttpError(404, 'Order not found');
  const order = await Order.findById(q.data.id).select('+accessToken').lean();
  if (!order || !safeEqualHex(order.accessToken, q.data.t)) throw new HttpError(404, 'Order not found');
  res.json({
    order: {
      _id: order._id,
      status: order.status,
      items: order.items,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      currency: order.currency,
      email: order.email,
      createdAt: order.createdAt,
    },
  });
});

// ---------- Admin ----------
router.get('/', requireAdmin, async (req, res) => {
  const q = z
    .object({
      status: z.enum(ORDER_STATUSES).optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(25),
    })
    .parse(req.query);
  const filter = q.status ? { status: q.status } : { status: { $ne: 'pending' as const } };
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .populate('user', 'name email')
      .lean(),
    Order.countDocuments(filter),
  ]);
  res.json({ orders, total, page: q.page, pages: Math.max(1, Math.ceil(total / q.limit)) });
});

router.get('/stats', requireAdmin, async (_req, res) => {
  const [revenue] = await Order.aggregate<{ total: number; count: number }>([
    { $match: { status: { $in: ['paid', 'shipped', 'delivered'] } } },
    { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
  ]);
  const toShip = await Order.countDocuments({ status: 'paid' });
  res.json({ revenue: revenue?.total ?? 0, orders: revenue?.count ?? 0, toShip });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const body = z
    .object({ status: z.enum(ORDER_STATUSES).optional(), trackingNumber: z.string().trim().max(100).optional() })
    .parse(req.body);
  const order = await Order.findByIdAndUpdate(String(req.params.id), body, { returnDocument: 'after' }).lean();
  if (!order) throw new HttpError(404, 'Order not found');
  res.json({ order });
});

export default router;
