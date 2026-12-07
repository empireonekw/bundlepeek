import { Router } from 'express';
import { z } from 'zod';
import type { QueryFilter } from 'mongoose';
import { Product, IProduct } from '../models/Product';
import { optionalAuth, requireAdmin } from '../middleware/auth';
import { HttpError } from '../utils/HttpError';
import { escapeRegex, slugify } from '../utils/slug';

const router = Router();

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'name']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  all: z.enum(['1']).optional(), // admin only: include inactive products
});

const SORTS = {
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  name: { name: 1 },
} as const;

router.get('/', optionalAuth, async (req, res) => {
  const q = listQuery.parse(req.query);
  const filter: QueryFilter<IProduct> = {};
  if (!(q.all && req.user?.role === 'admin')) filter.active = true;
  if (q.category) filter.category = q.category;
  if (q.featured) filter.featured = q.featured === 'true';
  if (q.q) {
    const rx = new RegExp(escapeRegex(q.q), 'i');
    filter.$or = [{ name: rx }, { description: rx }, { category: rx }];
  }
  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[q.sort])
      .skip((q.page - 1) * q.limit)
      .limit(q.limit)
      .lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page: q.page, pages: Math.max(1, Math.ceil(total / q.limit)) });
});

router.get('/categories', async (_req, res) => {
  const categories = await Product.distinct('category', { active: true });
  res.json({ categories: categories.sort() });
});

router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: String(req.params.slug), active: true }).lean();
  if (!product) throw new HttpError(404, 'Product not found');
  res.json({ product });
});

// ---------- Admin ----------
const productInput = z.object({
  name: z.string().trim().min(1).max(140),
  description: z.string().trim().min(1).max(5000),
  price: z.number().int('Price must be in paisa (whole number)').min(100, 'Minimum price is Rs 1'),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  // https:// URL, or a path served by the site itself (e.g. /products/lawn-suit.jpg in client/public)
  images: z.array(z.union([z.url().max(1000), z.string().regex(/^\/[\w\-./]+$/, 'Invalid image path')])).max(10).default([]),
  category: z.string().trim().min(1).max(60),
  stock: z.number().int().min(0),
  active: z.boolean().default(true),
  featured: z.boolean().default(false),
});

async function uniqueSlug(name: string, excludeId?: string): Promise<string> {
  const base = slugify(name) || 'product';
  let slug = base;
  for (let i = 2; await Product.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) }); i++) {
    slug = `${base}-${i}`;
  }
  return slug;
}

router.post('/', requireAdmin, async (req, res) => {
  const body = productInput.parse(req.body);
  const product = await Product.create({ ...body, slug: await uniqueSlug(body.name) });
  res.status(201).json({ product });
});

router.put('/:id', requireAdmin, async (req, res) => {
  const body = productInput.parse(req.body);
  const id = String(req.params.id);
  const product = await Product.findById(id);
  if (!product) throw new HttpError(404, 'Product not found');
  if (body.name !== product.name) product.slug = await uniqueSlug(body.name, id);
  product.set({ ...body, compareAtPrice: body.compareAtPrice ?? undefined });
  await product.save();
  res.json({ product });
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const product = await Product.findByIdAndDelete(String(req.params.id));
  if (!product) throw new HttpError(404, 'Product not found');
  res.json({ ok: true });
});

export default router;
