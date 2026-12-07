import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { User } from '../models/User';
import { Order } from '../models/Order';
import { clearSession, issueSession, optionalAuth, requireAuth } from '../middleware/auth';
import { HttpError } from '../utils/HttpError';

const router = Router();

// Brute-force protection on credential endpoints
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-8', legacyHeaders: false });

const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.email().max(200),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  acceptTerms: z.literal(true, { error: 'You must accept the Terms and Privacy Policy' }),
});

const loginSchema = z.object({ email: z.email(), password: z.string().min(1).max(128) });

const publicUser = (u: { _id: unknown; name: string; email: string; role: string; createdAt?: Date }) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
});

router.post('/register', authLimiter, async (req, res) => {
  const body = registerSchema.parse(req.body);
  const email = body.email.toLowerCase();
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
  const passwordHash = await bcrypt.hash(body.password, 12);
  const user = await User.create({ name: body.name, email, passwordHash });
  // Link any guest orders placed with this email
  await Order.updateMany({ email, user: { $exists: false } }, { user: user._id });
  issueSession(res, { id: user.id, role: user.role as 'customer' | 'admin' });
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', authLimiter, async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await User.findOne({ email: body.email.toLowerCase() }).select('+passwordHash');
  // Same error for unknown email and wrong password (prevents account enumeration)
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  issueSession(res, { id: user.id, role: user.role as 'customer' | 'admin' });
  res.json({ user: publicUser(user) });
});

router.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

/** Returns { user: null } for guests (200, not 401) so the storefront doesn't log errors on every page load. */
router.get('/me', optionalAuth, async (req, res) => {
  const user = req.user ? await User.findById(req.user.id).lean() : null;
  if (req.user && !user) clearSession(res);
  res.json({ user: user ? publicUser(user) : null });
});

router.patch('/me', requireAuth, async (req, res) => {
  const body = z.object({ name: z.string().trim().min(1).max(80) }).parse(req.body);
  const user = await User.findByIdAndUpdate(req.user!.id, { name: body.name }, { returnDocument: 'after' }).lean();
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user: publicUser(user) });
});

router.post('/change-password', authLimiter, requireAuth, async (req, res) => {
  const body = z
    .object({ currentPassword: z.string().min(1), newPassword: z.string().min(8).max(128) })
    .parse(req.body);
  const user = await User.findById(req.user!.id).select('+passwordHash');
  if (!user || !(await bcrypt.compare(body.currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is incorrect');
  }
  user.passwordHash = await bcrypt.hash(body.newPassword, 12);
  await user.save();
  res.json({ ok: true });
});

/** Privacy: right of access / data portability (GDPR Art. 15 & 20, CCPA). */
router.get('/me/export', requireAuth, async (req, res) => {
  const user = await User.findById(req.user!.id).lean();
  if (!user) throw new HttpError(404, 'User not found');
  const orders = await Order.find({ user: user._id }).select('-__v').lean();
  res.setHeader('Content-Disposition', 'attachment; filename="my-data.json"');
  res.json({ exportedAt: new Date().toISOString(), account: publicUser(user), orders });
});

/** Privacy: right to erasure (GDPR Art. 17, CCPA). Order records are kept but unlinked (tax/accounting law). */
router.delete('/me', requireAuth, async (req, res) => {
  const body = z.object({ password: z.string().min(1) }).parse(req.body);
  const user = await User.findById(req.user!.id).select('+passwordHash');
  if (!user) throw new HttpError(404, 'User not found');
  if (!(await bcrypt.compare(body.password, user.passwordHash))) throw new HttpError(400, 'Password is incorrect');
  if (user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) <= 1) {
    throw new HttpError(400, 'You are the only admin. Create another admin before deleting this account.');
  }
  await Order.updateMany({ user: user._id }, { $unset: { user: 1 } });
  await user.deleteOne();
  clearSession(res);
  res.json({ ok: true });
});

export default router;
