import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env';
import { Product } from './models/Product';
import { User } from './models/User';
import { slugify } from './utils/slug';

/**
 * Product photos: free Unsplash License images (commercial use allowed, no attribution required).
 * Loaded from Unsplash's CDN. Replace with photos of YOUR real stock before going live.
 * Credits: Raju Kumar, Subhra Jyoti Paul, Morni Saree, LA International MakeUp Academy, Muhammad Abdullah,
 * Muneeb Malhotra, Muhammad Numan, Noor Alam, Tanmay Abhay Mahajan, Kushagrta Roy (all via unsplash.com).
 */
const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&crop=faces,center&auto=format&q=80`;

// Dummy catalogue: suits only. Prices are in paisa (Rs × 100).
const S = (name: string, image: string, category: string, rs: number, stock: number, description: string, extra: { compareAt?: number; featured?: boolean } = {}) => ({
  name, image, category, price: rs * 100, stock, description,
  ...(extra.compareAt && { compareAtPrice: extra.compareAt * 100 }),
  featured: Boolean(extra.featured),
});

const SAMPLE_PRODUCTS = [
  S('Pink Embroidered Lawn 3-Piece Suit', '1776436817748-f8e10a7e75b0', 'Lawn Suits', 6499, 40,
    'Pink summer lawn suit with an embroidered front, printed back and sleeves, and a matching dupatta.\n\nShirt: 3 m embroidered lawn\nDupatta: 2.5 m chiffon\nTrouser: 2.5 m cotton\n\nUnstitched.', { compareAt: 7999, featured: true }),
  S('Red Printed Lawn Suit with Floral Dupatta', '1759840278381-bf7d5e332050', 'Lawn Suits', 4499, 55,
    'Red lawn shirt with an embroidered neckline and a floral printed dupatta.\n\nShirt: 3 m lawn\nDupatta: 2.5 m voile\nTrouser: 2.5 m cotton\n\nUnstitched.', { featured: true }),
  S('Magenta Cotton Salwar Suit', '1780504863283-3157e6d141e1', 'Cotton Suits', 3799, 60,
    'Everyday magenta cotton salwar suit with a contrast printed dupatta. Soft, breathable and easy to care for.\n\nShirt: 3 m cotton\nDupatta: 2.5 m printed cotton\nSalwar: 2.5 m cotton\n\nUnstitched.'),
  S('Pink Linen Salwar Kameez', '1790499401365-24d8268efe7f', 'Cotton Suits', 4199, 35,
    'Light pink linen-blend salwar kameez with a delicate printed dupatta, for spring and early autumn.\n\nShirt: 3 m linen blend\nDupatta: 2.5 m printed\nSalwar: 2.5 m cotton\n\nUnstitched.'),
  S('Mustard & Maroon Festive Formal Suit', '1767955694884-d4bf352c23c2', 'Formal Suits', 12999, 15,
    'Mustard and maroon festive suit with heavy embroidery and a bordered dupatta. Perfect for mehndi, weddings and Eid.\n\nShirt: embroidered with inner\nDupatta: 2.5 m bordered\nTrouser: 2.5 m raw silk\n\nUnstitched.', { compareAt: 14999, featured: true }),
  S('Grey Cotton Suit with Embroidered Dupatta', '1773439878281-5aa23c34dcaa', 'Ready-to-Wear Suits', 5299, 30,
    'Ready-to-wear grey cotton shirt and trouser with a black embroidered dupatta.\n\nSize: Medium (chest 38", length 40")\nFabric: 100% cotton', { featured: true }),
  S('Winter Khaddar Suit with Wool Shawl', '1694036317280-250d7ecce698', 'Winter Suits', 5999, 25,
    'Warm printed khaddar suit with a soft blue wool-blend shawl.\n\nShirt: 3 m khaddar\nShawl: 2.25 m wool blend\nTrouser: 2.5 m khaddar\n\nUnstitched.'),
  S("Men's White Wash & Wear Shalwar Kameez", '1734418040900-e964f84e8abb', "Men's Suits", 4999, 50,
    'Classic white wash & wear shalwar kameez that stays crisp all day.\n\nFabric: 4.5 m premium wash & wear\n\nUnstitched.', { featured: true }),
  S("Men's Off-White Cotton Shalwar Kameez (Stitched)", '1734418038940-2e5ee6a1b478', "Men's Suits", 5799, 30,
    'Stitched off-white cotton shalwar kameez with a classic collar and side pockets.\n\nSize: Medium (chest 42", kameez length 40")\nFabric: premium cotton'),
  S("Men's Royal Blue Kurta Pajama Suit", '1770359993283-a2c2f386584e', "Men's Suits", 5999, 25,
    'Stitched royal blue cotton kurta with a band collar and matching pajama.\n\nSize: Medium (chest 42", kurta length 40")'),
  S("Men's 3-Piece Kurta Suit with Waistcoat", '1774267230662-575d1f4ec1bd', "Men's Suits", 8999, 20,
    'Lilac kurta and pajama with a silver embellished waistcoat for weddings and Eid.\n\nSize: Medium (chest 40")\nIncludes: kurta, pajama, waistcoat', { compareAt: 9999 }),
  S("Boys' Purple Kurta Shalwar Suit", '1774438023077-d383f623b81c', 'Kids Suits', 2999, 40,
    'Purple cotton kurta shalwar suit for boys with light self-embroidery.\n\nSize: 7–8 years\nFabric: soft cotton', { featured: true }),
];

export async function seedIfEmpty(force = false): Promise<void> {
  if (force) {
    const { deletedCount } = await Product.deleteMany({});
    console.log(`🗑️  Removed all ${deletedCount} existing products`);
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
