import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env';
import { Product } from './models/Product';
import { User } from './models/User';
import { slugify } from './utils/slug';

const img = (slug: string) => `/products/${slug}.svg`; // illustrated placeholders in client/public/products

/** Slugs of the first (non-clothing) demo catalogue — removed automatically by `npm run seed`. */
const OLD_SAMPLE_SLUGS = [
  'velvet-bridal-lehenga-choli',
  'organic-cotton-tee', 'everyday-hoodie', 'canvas-tote-bag', 'ceramic-pour-over-set',
  'soy-wax-candle', 'linen-notebook', 'brass-pen', 'wool-beanie',
];

// Dummy catalogue of Pakistani clothing. Prices are in paisa (Rs × 100).
const SAMPLE_PRODUCTS = [
  { name: 'Embroidered Lawn 3-Piece Suit (Unstitched)', image: 'lawn-3pc-embroidered', category: "Women's Lawn", price: 649900, compareAtPrice: 799900, stock: 40, featured: true,
    description: 'Summer lawn suit with an embroidered front, printed back and sleeves, and a printed chiffon dupatta.\n\nShirt: 3 m embroidered lawn\nDupatta: 2.5 m printed chiffon\nTrouser: 2.5 m dyed cotton\n\nUnstitched. Colors may vary slightly due to photography.' },
  { name: 'Printed Lawn 2-Piece (Unstitched)', image: 'printed-lawn-2pc', category: "Women's Lawn", price: 399900, stock: 60,
    description: 'Digitally printed lawn shirt with a matching dyed cotton trouser. Breathable and light, ideal for everyday summer wear.\n\nShirt: 3 m printed lawn\nTrouser: 2.5 m dyed cotton\n\nUnstitched.' },
  { name: 'Chiffon Embroidered Formal Suit', image: 'chiffon-formal-suit', category: "Women's Formal", price: 1299900, compareAtPrice: 1499900, stock: 15, featured: true,
    description: 'Festive formal suit with an embroidered chiffon front, sequin work on the neckline and an embroidered organza dupatta. Perfect for weddings and Eid.\n\nShirt: embroidered chiffon with inner\nDupatta: 2.5 m organza\nTrouser: 2.5 m raw silk\n\nUnstitched.' },
  { name: 'Embroidered Net Lehenga Choli (Stitched)', image: 'bridal-lehenga', category: "Women's Formal", price: 1899900, compareAtPrice: 2199900, stock: 8,
    description: 'Ready-to-wear net lehenga with resham and sequin embroidery, a matching raw-silk choli and a bordered net dupatta. Ideal for mehndi, nikkah and wedding guests.\n\nSize: Medium (chest 38", lehenga length 42")\nIn stock, ships in 1–2 working days.' },
  { name: 'Khaddar Winter 3-Piece (Unstitched)', image: 'khaddar-winter-3pc', category: "Women's Winter", price: 549900, stock: 35,
    description: 'Warm khaddar suit with a printed shirt, a wool-blend shawl and a dyed khaddar trouser. Soft, thick fabric for winter.\n\nShirt: 3 m printed khaddar\nShawl: 2.25 m wool blend\nTrouser: 2.5 m dyed khaddar\n\nUnstitched.' },
  { name: 'Cotton Block-Print Kurti (Stitched)', image: 'cotton-kurti', category: "Women's Pret", price: 249900, stock: 50, featured: true,
    description: 'Ready-to-wear block-printed cotton kurti with a round neck and three-quarter sleeves.\n\nSize: Medium (chest 38", length 40")\nFabric: 100% cotton\nCare: hand wash cold, iron on reverse.' },
  { name: "Men's Wash & Wear Shalwar Kameez", image: 'men-shalwar-kameez', category: "Men's Shalwar Kameez", price: 499900, stock: 45, featured: true,
    description: 'Classic wash & wear suit that stays crisp all day and needs very little ironing.\n\nFabric: 4.5 m premium wash & wear\nColor: off-white\n\nUnstitched. Free tailoring tips included in the box.' },
  { name: "Men's Embroidered Kurta Pajama (Stitched)", image: 'men-kurta-pajama', category: "Men's Kurta", price: 699900, stock: 25,
    description: 'Stitched cotton kurta with self-embroidery on the collar and placket, plus a matching pajama. Great for Eid, Jummah and family events.\n\nSize: Medium (chest 42", kurta length 40")\nFabric: cotton-silk blend' },
  { name: "Men's Jamawar Waistcoat", image: 'men-waistcoat', category: "Men's Kurta", price: 749900, compareAtPrice: 899900, stock: 20,
    description: 'Tailored jamawar waistcoat (wasket) with a mandarin collar and gold-tone buttons. Wear it over a kurta or shalwar kameez for a formal look.\n\nSize: Medium (chest 40")\nLining: satin' },
  { name: 'Kids Eid Kurta Shalwar Set', image: 'kids-eid-kurta', category: 'Kids', price: 299900, stock: 40, featured: true,
    description: 'Comfortable cotton kurta shalwar set for boys with light embroidery on the collar.\n\nSize: 5–6 years\nFabric: soft cotton\nCare: machine wash cold.' },
  { name: 'Embroidered Chiffon Dupatta', image: 'chiffon-dupatta', category: 'Accessories', price: 189900, stock: 70,
    description: 'Lightweight chiffon dupatta with scattered embroidery and a lace border. Pairs with plain kurtis and suits.\n\nSize: 2.5 m × 1.1 m' },
  { name: 'Handmade Peshawari Chappal', image: 'peshawari-chappal', category: 'Accessories', price: 349900, stock: 0,
    description: 'Traditional handmade Peshawari chappal in genuine leather with a cushioned sole.\n\nSize: 42 (UK 8)' },
];

export async function seedIfEmpty(force = false): Promise<void> {
  if (force) {
    const { deletedCount } = await Product.deleteMany({ slug: { $in: OLD_SAMPLE_SLUGS } });
    await Product.bulkWrite(
      SAMPLE_PRODUCTS.map(({ image, ...p }) => {
        const slug = slugify(p.name);
        return { updateOne: { filter: { slug }, update: { $set: { ...p, slug, images: [img(image)] } }, upsert: true } };
      }),
    );
    console.log(`🌱 Removed ${deletedCount} old demo products, added/updated ${SAMPLE_PRODUCTS.length} dress products (your own products were kept)`);
  }
  if ((await Product.estimatedDocumentCount()) === 0) {
    await Product.insertMany(
      SAMPLE_PRODUCTS.map(({ image, ...p }) => ({ ...p, slug: slugify(p.name), images: [img(image)] })),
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
