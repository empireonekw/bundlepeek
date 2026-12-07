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

/** Products from earlier demo catalogues — removed automatically by `npm run seed`. */
const OLD_SAMPLE_SLUGS = [
  'organic-cotton-tee', 'everyday-hoodie', 'canvas-tote-bag', 'ceramic-pour-over-set',
  'soy-wax-candle', 'linen-notebook', 'brass-pen', 'wool-beanie', 'velvet-bridal-lehenga-choli',
  'cotton-block-print-kurti-stitched', 'men-s-embroidered-kurta-pajama-stitched', 'embroidered-chiffon-dupatta',
  'handmade-peshawari-chappal', 'printed-lawn-2-piece-unstitched', 'chiffon-embroidered-formal-suit',
  'khaddar-winter-3-piece-unstitched', 'men-s-wash-wear-shalwar-kameez', 'men-s-jamawar-waistcoat', 'kids-eid-kurta-shalwar-set',
];

// Dummy catalogue of Pakistani clothing. Prices are in paisa (Rs × 100). Names/colours match the photos.
const SAMPLE_PRODUCTS = [
  { name: 'Embroidered Lawn 3-Piece Suit (Unstitched)', image: '1776436817748-f8e10a7e75b0', category: "Women's Lawn", price: 649900, compareAtPrice: 799900, stock: 40, featured: true,
    description: 'Pink summer lawn suit with an embroidered front, printed back and sleeves, and a matching dupatta.\n\nShirt: 3 m embroidered lawn\nDupatta: 2.5 m printed chiffon\nTrouser: 2.5 m dyed cotton\n\nUnstitched. Colour may vary slightly due to photography.' },
  { name: 'Printed Lawn 2-Piece with Dupatta', image: '1759840278381-bf7d5e332050', category: "Women's Lawn", price: 449900, stock: 60,
    description: 'Red lawn kurta with an embroidered neckline and a floral printed dupatta. Breathable and light, ideal for everyday summer wear.\n\nShirt: 3 m lawn\nDupatta: 2.5 m printed voile\n\nUnstitched.' },
  { name: 'Embroidered Festive Formal Suit', image: '1767955694884-d4bf352c23c2', category: "Women's Formal", price: 1299900, compareAtPrice: 1499900, stock: 15, featured: true,
    description: 'Mustard and maroon festive outfit with heavy embroidery and a bordered dupatta. Perfect for mehndi, weddings and Eid.\n\nShirt: embroidered with inner\nDupatta: 2.5 m bordered\nBottom: 2.5 m raw silk\n\nUnstitched.' },
  { name: 'Embroidered Net Lehenga Choli (Stitched)', image: '1794893552686-6dcb717f20df', category: "Women's Formal", price: 1899900, compareAtPrice: 2199900, stock: 8, featured: true,
    description: 'Ready-to-wear blush pink net lehenga with resham and sequin embroidery, a matching choli and an embroidered net dupatta. Ideal for nikkah and wedding guests.\n\nSize: Medium (chest 38", lehenga length 42")\nIn stock, ships in 1–2 working days.' },
  { name: 'Winter Suit with Wool-Blend Shawl', image: '1694036317280-250d7ecce698', category: "Women's Winter", price: 549900, stock: 35,
    description: 'Warm winter suit with a printed khaddar shirt and a soft blue wool-blend shawl.\n\nShirt: 3 m printed khaddar\nShawl: 2.25 m wool blend\nTrouser: 2.5 m dyed khaddar\n\nUnstitched.' },
  { name: 'Grey Cotton Kurta with Embroidered Dupatta (Stitched)', image: '1773439878281-5aa23c34dcaa', category: "Women's Pret", price: 389900, stock: 50, featured: true,
    description: 'Ready-to-wear grey cotton kurta and trouser with a black embroidered dupatta.\n\nSize: Medium (chest 38", length 40")\nFabric: 100% cotton\nCare: hand wash cold, iron on reverse.' },
  { name: "Men's White Shalwar Kameez", image: '1734418040900-e964f84e8abb', category: "Men's Shalwar Kameez", price: 499900, stock: 45, featured: true,
    description: 'Classic white wash & wear shalwar kameez that stays crisp all day and needs very little ironing.\n\nFabric: 4.5 m premium wash & wear\n\nUnstitched.' },
  { name: "Men's Royal Blue Kurta Pajama (Stitched)", image: '1770359993283-a2c2f386584e', category: "Men's Kurta", price: 599900, stock: 25,
    description: 'Stitched royal blue cotton kurta with a band collar and a matching pajama. Great for Eid, Jummah and family events.\n\nSize: Medium (chest 42", kurta length 40")\nFabric: cotton blend' },
  { name: "Men's Kurta with Embellished Waistcoat", image: '1774267230662-575d1f4ec1bd', category: "Men's Kurta", price: 899900, compareAtPrice: 999900, stock: 20,
    description: 'Lilac kurta pajama paired with a silver embellished waistcoat for a formal look at weddings and Eid.\n\nSize: Medium (chest 40")\nIncludes: kurta, pajama, waistcoat' },
  { name: 'Kids Purple Eid Kurta Set', image: '1774438023077-d383f623b81c', category: 'Kids', price: 299900, stock: 40, featured: true,
    description: 'Comfortable purple cotton kurta and shalwar set for boys, with light self-embroidery.\n\nSize: 7–8 years\nFabric: soft cotton\nCare: machine wash cold.' },
  { name: "Men's Leather Sandals", image: '1585120824848-8a5cd41493d2', category: 'Accessories', price: 349900, stock: 30,
    description: 'Black and brown leather sandals with a cushioned footbed. Pairs well with shalwar kameez and kurta.\n\nSize: 42 (UK 8)\nUpper: genuine leather' },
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
