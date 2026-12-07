import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env';
import { Product } from './models/Product';
import { User } from './models/User';
import { slugify } from './utils/slug';

const img = (seed: string) => `https://picsum.photos/seed/${seed}/800/800`;

const SAMPLE_PRODUCTS = [
  { name: 'Organic Cotton Tee', category: 'Apparel', price: 249900, compareAtPrice: 299900, stock: 120, featured: true, seed: 'tee',
    description: 'A heavyweight 100% organic cotton t-shirt with a relaxed fit. Pre-shrunk, garment dyed and built to last. Machine wash cold.' },
  { name: 'Everyday Hoodie', category: 'Apparel', price: 549900, stock: 45, featured: true, seed: 'hoodie',
    description: 'Brushed fleece hoodie in a midweight 380gsm cotton blend. Double-lined hood, ribbed cuffs and a roomy kangaroo pocket.' },
  { name: 'Canvas Tote Bag', category: 'Accessories', price: 149900, stock: 200, seed: 'tote',
    description: '16oz natural canvas tote with reinforced handles and an interior pocket. Fits a 15" laptop.' },
  { name: 'Ceramic Pour-Over Set', category: 'Home', price: 399900, stock: 30, featured: true, seed: 'coffee',
    description: 'Hand-glazed ceramic dripper with a matching 500ml carafe. Makes 1–3 cups. Dishwasher safe.' },
  { name: 'Soy Wax Candle', category: 'Home', price: 179900, stock: 80, seed: 'candle',
    description: 'Hand-poured soy wax candle with a cotton wick and notes of cedar, amber and sea salt. ~50 hour burn time.' },
  { name: 'Linen Notebook', category: 'Stationery', price: 99900, stock: 150, seed: 'notebook',
    description: 'A5 lay-flat notebook with a linen cover and 192 pages of 100gsm dot-grid paper. Fountain-pen friendly.' },
  { name: 'Brass Pen', category: 'Stationery', price: 249900, stock: 60, featured: true, seed: 'pen',
    description: 'Solid brass ballpoint that develops a unique patina over time. Accepts standard Parker-style refills.' },
  { name: 'Wool Beanie', category: 'Accessories', price: 189900, stock: 0, seed: 'beanie',
    description: 'Ribbed merino wool beanie. Soft, breathable and naturally temperature regulating. One size fits most.' },
];

export async function seedIfEmpty(force = false): Promise<void> {
  if (force) await Product.deleteMany({});
  if ((await Product.estimatedDocumentCount()) === 0) {
    await Product.insertMany(
      SAMPLE_PRODUCTS.map(({ seed, ...p }) => ({ ...p, slug: slugify(p.name), images: [img(seed)] })),
    );
    console.log(`🌱 Seeded ${SAMPLE_PRODUCTS.length} sample products`);
  }

  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const email = env.ADMIN_EMAIL.toLowerCase();
    if (!(await User.exists({ email }))) {
      await User.create({
        name: 'Store Admin',
        email,
        passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 12),
        role: 'admin',
      });
      console.log(`👤 Admin account created: ${email} (password from ADMIN_PASSWORD in .env)`);
    }
  }
}

// `npm run seed` → reset products in the database pointed to by MONGO_URI
if (require.main === module) {
  (async () => {
    if (!env.MONGO_URI) throw new Error('Set MONGO_URI in .env to seed a real database');
    await mongoose.connect(env.MONGO_URI);
    await seedIfEmpty(process.argv.includes('--force'));
    await mongoose.disconnect();
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
