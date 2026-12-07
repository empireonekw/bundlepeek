import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env';
import { Product } from './models/Product';
import { User } from './models/User';
import { slugify } from './utils/slug';

/**
 * DEMO CATALOGUE — 26 suits in 6 categories.
 * Photos: free Unsplash License images (commercial use allowed), loaded from Unsplash's CDN.
 * Replace with photos of YOUR real stock before going live.
 *
 * Bump CATALOG_VERSION whenever you change the demo list: on the next server start, old demo
 * products are removed and the new ones added automatically (your own products are never touched).
 */
export const CATALOG_VERSION = 'suits-v2';

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=900&h=1200&fit=crop&crop=faces,center&auto=format&q=80`;

interface Spec {
  name: string;
  photo: string;
  category: string;
  rs: number;
  was?: number;
  stock: number;
  featured?: boolean;
  intro: string;
  colour: string;
  fabric: string;
  pieces: string[];
  work: string;
  stitched?: string; // size details for ready-to-wear; omitted = unstitched
  occasion: string;
  care?: string;
}

const describe = (p: Spec) =>
  [
    p.intro,
    '',
    `Colour: ${p.colour}`,
    `Fabric: ${p.fabric}`,
    `Work: ${p.work}`,
    `Type: ${p.stitched ? 'Stitched (ready to wear)' : 'Unstitched (fabric for your tailor)'}`,
    p.stitched ? `Size: ${p.stitched}` : '',
    `Occasion: ${p.occasion}`,
    '',
    'What’s included:',
    ...p.pieces.map((x) => `• ${x}`),
    '',
    `Care: ${p.care ?? 'Dry clean recommended for the first wash, then gentle hand wash in cold water. Iron on reverse. Do not bleach.'}`,
    'Note: actual colour may vary slightly from the photo due to lighting and screen settings.',
    'Delivery: dispatched in 1–2 working days, delivered across Pakistan. 7-day exchange on unused items.',
  ]
    .filter((l, i, a) => !(l === '' && a[i - 1] === ''))
    .join('\n');

const W_UNSTITCHED_3 = (shirt: string, dupatta: string, trouser: string) => [
  `Shirt: ${shirt}`,
  `Dupatta: ${dupatta}`,
  `Trouser: ${trouser}`,
];

const SPECS: Spec[] = [
  // ---------- Lawn Suits (4) ----------
  { name: 'Pink Embroidered Lawn 3-Piece Suit', photo: '1776436817748-f8e10a7e75b0', category: 'Lawn Suits', rs: 6499, was: 7999, stock: 40, featured: true,
    intro: 'A bright summer lawn suit with an embroidered front panel and a soft matching dupatta. Light, breathable and perfect for hot days.',
    colour: 'Pink', fabric: 'Premium lawn (shirt), chiffon (dupatta), cambric cotton (trouser)', work: 'Thread embroidery on front and neckline',
    pieces: W_UNSTITCHED_3('3 m embroidered lawn', '2.5 m chiffon', '2.5 m dyed cambric'), occasion: 'Daywear, casual gatherings' },
  { name: 'Red Lawn Suit with Floral Dupatta', photo: '1759840278381-bf7d5e332050', category: 'Lawn Suits', rs: 4499, stock: 55, featured: true,
    intro: 'Classic red lawn shirt with an embroidered neckline, paired with a printed floral dupatta.',
    colour: 'Red with multi-colour floral dupatta', fabric: 'Lawn (shirt), voile (dupatta), cambric (trouser)', work: 'Embroidered neckline, digital print dupatta',
    pieces: W_UNSTITCHED_3('3 m lawn', '2.5 m printed voile', '2.5 m dyed cambric'), occasion: 'Daywear, office, family visits' },
  { name: 'Mint Green Lawn Suit with White Dupatta', photo: '1773439877245-79b5ac3244a8', category: 'Lawn Suits', rs: 5299, stock: 35,
    intro: 'Fresh mint green lawn suit with a crisp white dupatta — a calm, elegant summer look.',
    colour: 'Mint green with white', fabric: 'Lawn (shirt), chiffon (dupatta), cambric (trouser)', work: 'Self-print shirt, lace-trimmed dupatta',
    pieces: W_UNSTITCHED_3('3 m printed lawn', '2.5 m chiffon', '2.5 m dyed cambric'), occasion: 'Daywear, Jummah, casual events' },
  { name: 'Red Printed Lawn Suit (Everyday)', photo: '1759840278862-ef629e9b0f64', category: 'Lawn Suits', rs: 3999, was: 4499, stock: 60,
    intro: 'Easy everyday lawn suit in a rich red print with a contrast printed dupatta.',
    colour: 'Red', fabric: 'Lawn (shirt), lawn (dupatta), cambric (trouser)', work: 'All-over digital print',
    pieces: W_UNSTITCHED_3('3 m printed lawn', '2.5 m printed lawn', '2.5 m dyed cambric'), occasion: 'Everyday wear' },

  // ---------- Embroidered & Formal Suits (4) ----------
  { name: 'Mustard & Maroon Festive Formal Suit', photo: '1767955694884-d4bf352c23c2', category: 'Embroidered & Formal Suits', rs: 12999, was: 14999, stock: 15, featured: true,
    intro: 'Statement festive suit with heavy embroidery and a bordered dupatta — made for mehndi, weddings and Eid.',
    colour: 'Mustard and maroon', fabric: 'Raw silk (shirt & trouser), organza (dupatta)', work: 'Heavy resham and zari embroidery, bordered dupatta',
    pieces: W_UNSTITCHED_3('Embroidered raw silk front, back and sleeves', '2.5 m bordered organza', '2.5 m raw silk'), occasion: 'Weddings, mehndi, Eid' },
  { name: 'Sage Green Embroidered Chikankari Suit', photo: '1773439878222-c383967772de', category: 'Embroidered & Formal Suits', rs: 8999, stock: 20,
    intro: 'Sage green suit with delicate white chikankari-style embroidery for an understated formal look.',
    colour: 'Sage green with white embroidery', fabric: 'Cotton net (shirt), chiffon (dupatta), cambric (trouser)', work: 'White thread chikankari-style embroidery',
    pieces: W_UNSTITCHED_3('3 m embroidered cotton net', '2.5 m chiffon', '2.5 m dyed cambric'), occasion: 'Dinners, nikkah, Eid' },
  { name: 'Hot Pink Embroidered Formal Suit', photo: '1773439878533-77383b20577c', category: 'Embroidered & Formal Suits', rs: 9999, was: 11499, stock: 18, featured: true,
    intro: 'Vibrant hot pink suit with an embroidered front and sleeves — a festive favourite.',
    colour: 'Hot pink', fabric: 'Chiffon (shirt), chiffon (dupatta), silk (trouser)', work: 'Embroidered front, sleeves and border',
    pieces: W_UNSTITCHED_3('Embroidered chiffon front, back and sleeves with inner', '2.5 m chiffon', '2.5 m silk'), occasion: 'Eid, weddings, dholki' },
  { name: 'Grey Suit with Black Embroidered Dupatta', photo: '1773439878281-5aa23c34dcaa', category: 'Embroidered & Formal Suits', rs: 7499, stock: 25,
    intro: 'Modern grey suit lifted by a heavily embroidered black dupatta.',
    colour: 'Grey with black dupatta', fabric: 'Cotton silk (shirt & trouser), chiffon (dupatta)', work: 'Embroidered dupatta with border',
    pieces: ['Shirt: 3 m cotton silk', 'Dupatta: 2.5 m embroidered chiffon', 'Trouser: 2.5 m cotton silk'], occasion: 'Dinners, formal events' },

  // ---------- Cotton & Winter Suits (4) ----------
  { name: 'Magenta Cotton Salwar Suit', photo: '1780504863283-3157e6d141e1', category: 'Cotton & Winter Suits', rs: 3799, stock: 60,
    intro: 'Everyday magenta cotton salwar suit with a contrast printed dupatta. Soft, breathable and easy to care for.',
    colour: 'Magenta', fabric: '100% cotton', work: 'Printed dupatta',
    pieces: W_UNSTITCHED_3('3 m cotton', '2.5 m printed cotton', '2.5 m cotton'), occasion: 'Everyday wear', care: 'Machine wash cold, gentle cycle. Iron on reverse.' },
  { name: 'Pink Linen Salwar Kameez', photo: '1790499401365-24d8268efe7f', category: 'Cotton & Winter Suits', rs: 4199, stock: 35,
    intro: 'Light pink linen-blend salwar kameez with a printed dupatta, for spring and early autumn.',
    colour: 'Light pink', fabric: 'Linen blend (shirt), printed linen (dupatta), cotton (salwar)', work: 'Printed dupatta',
    pieces: W_UNSTITCHED_3('3 m linen blend', '2.5 m printed linen', '2.5 m cotton'), occasion: 'Everyday, office' },
  { name: 'Grey Cotton Suit with Black Shawl', photo: '1773439878338-c61b0fe9ed48', category: 'Cotton & Winter Suits', rs: 5499, stock: 30,
    intro: 'Warm grey cotton suit with a soft black shawl — cosy for winter evenings.',
    colour: 'Grey with black shawl', fabric: 'Cotton karandi (shirt & trouser), wool blend (shawl)', work: 'Self-texture fabric, shawl with border',
    pieces: ['Shirt: 3 m cotton karandi', 'Shawl: 2.25 m wool blend', 'Trouser: 2.5 m karandi'], occasion: 'Winter daywear' },
  { name: 'Khaddar Winter Suit with Blue Wool Shawl', photo: '1694036317280-250d7ecce698', category: 'Cotton & Winter Suits', rs: 5999, stock: 25,
    intro: 'Thick printed khaddar suit with a soft blue wool-blend shawl for cold days.',
    colour: 'Blue', fabric: 'Khaddar (shirt & trouser), wool blend (shawl)', work: 'Printed khaddar',
    pieces: ['Shirt: 3 m printed khaddar', 'Shawl: 2.25 m wool blend', 'Trouser: 2.5 m dyed khaddar'], occasion: 'Winter wear' },

  // ---------- Ready-to-Wear Suits (4) ----------
  { name: 'White Floral Kurta & Pajama Set (Stitched)', photo: '1745313452052-0e4e341f326c', category: 'Ready-to-Wear Suits', rs: 4599, stock: 40, featured: true,
    intro: 'Ready-to-wear white cotton kurta with floral motifs and matching pajama. Clean, fresh and comfortable.',
    colour: 'White with pink floral motifs', fabric: '100% cotton', work: 'Floral block print', stitched: 'Medium — chest 38", kurta length 40" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Pajama (stitched)'], occasion: 'Everyday, office, travel', care: 'Machine wash cold. Iron on reverse.' },
  { name: 'Pink Floral Kurta & Pants Set (Stitched)', photo: '1741847639057-b51a25d42892', category: 'Ready-to-Wear Suits', rs: 4299, stock: 45,
    intro: 'Soft pink floral kurta with straight pants — a ready-to-wear summer essential.',
    colour: 'Pink floral', fabric: 'Cotton lawn', work: 'Floral print, buttoned placket', stitched: 'Medium — chest 38", kurta length 38" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Straight pants (stitched)'], occasion: 'Everyday, casual outings', care: 'Machine wash cold. Iron on reverse.' },
  { name: 'Floral Print Co-ord Suit (Stitched)', photo: '1768651925875-d1523ed07cb6', category: 'Ready-to-Wear Suits', rs: 4999, was: 5499, stock: 30,
    intro: 'Relaxed-fit printed tunic and wide pants co-ord, styled for modern everyday wear.',
    colour: 'Multi-colour floral', fabric: 'Viscose linen', work: 'All-over print', stitched: 'Medium — chest 40", tunic length 34" (see Size Guide)',
    pieces: ['Tunic shirt (stitched)', 'Wide-leg pants (stitched)'], occasion: 'Everyday, brunch, travel' },
  { name: 'Pink Floral Bow-Neck Suit (Stitched)', photo: '1762777777819-4d9aa5529368', category: 'Ready-to-Wear Suits', rs: 4799, stock: 35,
    intro: 'Pink floral ready-to-wear suit with a tie-up bow neckline and matching trousers.',
    colour: 'Pink floral', fabric: 'Cotton', work: 'Floral print, bow-tie neckline', stitched: 'Medium — chest 38", shirt length 36" (see Size Guide)',
    pieces: ['Shirt (stitched)', 'Trouser (stitched)'], occasion: 'Everyday, casual events', care: 'Machine wash cold. Iron on reverse.' },

  // ---------- Men's Shalwar Kameez (5) ----------
  { name: "Men's White Wash & Wear Shalwar Kameez", photo: '1734418040900-e964f84e8abb', category: "Men's Shalwar Kameez", rs: 4999, stock: 50, featured: true,
    intro: 'Classic white wash & wear shalwar kameez that stays crisp all day with very little ironing.',
    colour: 'White', fabric: 'Premium wash & wear', work: 'Plain', pieces: ['Fabric: 4.5 m (enough for kameez and shalwar up to XL)'],
    occasion: 'Everyday, office, Jummah', care: 'Machine wash cold. Low-heat iron.' },
  { name: "Men's Off-White Cotton Shalwar Kameez (Stitched)", photo: '1734418038940-2e5ee6a1b478', category: "Men's Shalwar Kameez", rs: 5799, stock: 30,
    intro: 'Stitched off-white cotton shalwar kameez with a classic collar and side pockets.',
    colour: 'Off-white', fabric: 'Premium cotton', work: 'Plain, classic collar', stitched: 'Medium — chest 42", kameez length 40" (see Size Guide)',
    pieces: ['Kameez (stitched)', 'Shalwar (stitched)'], occasion: 'Everyday, Jummah, Eid', care: 'Machine wash cold. Iron while slightly damp.' },
  { name: "Men's Cream Kurta Shalwar (Stitched)", photo: '1781106785213-ee999c3edf50', category: "Men's Shalwar Kameez", rs: 5499, stock: 28,
    intro: 'Soft cream cotton kurta with a band collar, paired with a matching shalwar.',
    colour: 'Cream', fabric: 'Cotton blend', work: 'Self-embroidered placket', stitched: 'Medium — chest 42", kurta length 40" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Shalwar (stitched)'], occasion: 'Jummah, Eid, family events' },
  { name: "Men's Beige Cotton Shalwar Kameez", photo: '1785612824580-d6201a9ad982', category: "Men's Shalwar Kameez", rs: 4699, stock: 40,
    intro: 'Light beige cotton suit fabric for a comfortable, traditional shalwar kameez.',
    colour: 'Beige', fabric: '100% cotton', work: 'Plain', pieces: ['Fabric: 4.5 m unstitched'],
    occasion: 'Everyday, summer', care: 'Machine wash cold. Iron on medium heat.' },
  { name: "Men's Black Printed Kurta Shalwar (Stitched)", photo: '1780246331110-54475c957c8b', category: "Men's Shalwar Kameez", rs: 5299, stock: 25,
    intro: 'Black kurta with a subtle printed pattern and a white shalwar — sharp and modern.',
    colour: 'Black with white shalwar', fabric: 'Cotton', work: 'Subtle all-over print', stitched: 'Medium — chest 42", kurta length 39" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Shalwar (stitched)'], occasion: 'Evenings, family events' },

  // ---------- Men's Kurta & Waistcoat Suits (5) ----------
  { name: "Men's Royal Blue Kurta Pajama Suit", photo: '1770359993283-a2c2f386584e', category: "Men's Kurta & Waistcoat Suits", rs: 5999, stock: 25, featured: true,
    intro: 'Stitched royal blue cotton kurta with a band collar and matching pajama.',
    colour: 'Royal blue', fabric: 'Cotton blend', work: 'Plain, band collar', stitched: 'Medium — chest 42", kurta length 40" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Pajama (stitched)'], occasion: 'Eid, Jummah, family events' },
  { name: "Men's 3-Piece Lilac Kurta Suit with Waistcoat", photo: '1774267230662-575d1f4ec1bd', category: "Men's Kurta & Waistcoat Suits", rs: 8999, was: 9999, stock: 20,
    intro: 'Lilac kurta and pajama with a silver embellished waistcoat for weddings and Eid.',
    colour: 'Lilac with silver waistcoat', fabric: 'Cotton silk (kurta & pajama), jacquard (waistcoat)', work: 'Embellished waistcoat', stitched: 'Medium — chest 40" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Pajama (stitched)', 'Waistcoat (stitched)'], occasion: 'Weddings, Eid, nikkah' },
  { name: "Men's Sky Blue Kurta with Navy Waistcoat", photo: '1767775498862-d4740ce574ce', category: "Men's Kurta & Waistcoat Suits", rs: 8499, stock: 18,
    intro: 'Sky blue kurta pajama paired with a patterned navy waistcoat — a smart festive look.',
    colour: 'Sky blue with navy waistcoat', fabric: 'Cotton (kurta & pajama), jamawar (waistcoat)', work: 'Patterned waistcoat', stitched: 'Medium — chest 42" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Pajama (stitched)', 'Waistcoat (stitched)'], occasion: 'Eid, mehndi, functions' },
  { name: "Men's Blue Embroidered Kurta (Stitched)", photo: '1772736243289-872f9ac73cf8', category: "Men's Kurta & Waistcoat Suits", rs: 6499, stock: 22,
    intro: 'Denim-blue cotton kurta with tonal embroidery on the collar and placket, with matching trousers.',
    colour: 'Denim blue', fabric: 'Cotton', work: 'Tonal embroidery on collar and placket', stitched: 'Large — chest 44", kurta length 41" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Trouser (stitched)'], occasion: 'Eid, Jummah, dinners' },
  { name: "Men's Pink Kurta Suit with Jacket", photo: '1774267230654-ad5335ecd6f0', category: "Men's Kurta & Waistcoat Suits", rs: 9499, stock: 15,
    intro: 'Soft pink kurta pajama with a matching short jacket for a modern festive outfit.',
    colour: 'Pink', fabric: 'Cotton silk', work: 'Embroidered jacket', stitched: 'Medium — chest 40" (see Size Guide)',
    pieces: ['Kurta (stitched)', 'Pajama (stitched)', 'Jacket (stitched)'], occasion: 'Weddings, mehndi, Eid' },
];

const SAMPLE_PRODUCTS = SPECS.map((p) => ({
  name: p.name,
  slug: slugify(p.name),
  category: p.category,
  price: p.rs * 100, // paisa
  ...(p.was && { compareAtPrice: p.was * 100 }),
  stock: p.stock,
  featured: Boolean(p.featured),
  active: true,
  images: [img(p.photo)],
  description: describe(p),
}));

/** A product is an old demo item if it came from an earlier demo catalogue (placeholder or Unsplash images). */
const isOldDemo = {
  $or: [
    { images: { $elemMatch: { $regex: '^https://picsum\\.photos/' } } },
    { images: { $elemMatch: { $regex: '^/products/.*\\.svg$' } } },
    { images: { $elemMatch: { $regex: '^https://images\\.unsplash\\.com/' } } },
  ],
};

/**
 * Keeps the demo catalogue in sync. Runs on every start, but only acts when CATALOG_VERSION changes
 * (or with force). Products you add yourself (your own image links/uploads) are never removed.
 */
export async function seedIfEmpty(force = false): Promise<void> {
  const settings = mongoose.connection.db!.collection<{ _id: string; value: string }>('settings');
  const current = await settings.findOne({ _id: 'catalogVersion' });

  if (force || current?.value !== CATALOG_VERSION) {
    const { deletedCount } = await Product.deleteMany(isOldDemo);
    await Product.insertMany(SAMPLE_PRODUCTS);
    await settings.updateOne({ _id: 'catalogVersion' }, { $set: { value: CATALOG_VERSION } }, { upsert: true });
    console.log(`🌱 Demo catalogue ${CATALOG_VERSION}: removed ${deletedCount} old demo products, added ${SAMPLE_PRODUCTS.length} suits`);
  }

  if (env.ADMIN_EMAIL && env.ADMIN_PASSWORD) {
    const email = env.ADMIN_EMAIL.toLowerCase();
    if (!(await User.exists({ email }))) {
      await User.create({ name: 'Store Admin', email, passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 12), role: 'admin' });
      console.log(`👤 Admin account created: ${email} (password from ADMIN_PASSWORD in .env)`);
    }
  }
}

// `npm run seed` → force-refresh the demo catalogue in the database pointed to by MONGO_URI
if (require.main === module) {
  (async () => {
    if (!env.MONGO_URI) throw new Error('Set MONGO_URI in .env to seed a real database');
    await mongoose.connect(env.MONGO_URI);
    await seedIfEmpty(true);
    await mongoose.disconnect();
  })().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
