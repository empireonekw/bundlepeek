import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAdmin } from '../middleware/auth';
import { ContactMessage } from '../models/ContactMessage';
import { HttpError } from '../utils/HttpError';

const router = Router();
const contactLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false });

router.post('/', contactLimiter, async (req, res) => {
  const body = z
    .object({
      name: z.string().trim().min(1).max(100),
      email: z.email().max(200),
      subject: z.string().trim().min(1).max(200),
      orderNumber: z.string().trim().max(50).optional(),
      message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
      website: z.string().max(0).optional(), // honeypot: bots fill this hidden field
    })
    .parse(req.body);
  const { website: _hp, ...data } = body;
  await ContactMessage.create(data);
  res.status(201).json({ ok: true });
});

router.get('/', requireAdmin, async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(200).lean();
  res.json({ messages });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const body = z.object({ handled: z.boolean() }).parse(req.body);
  const msg = await ContactMessage.findByIdAndUpdate(String(req.params.id), body, { returnDocument: 'after' }).lean();
  if (!msg) throw new HttpError(404, 'Message not found');
  res.json({ message: msg });
});

export default router;
