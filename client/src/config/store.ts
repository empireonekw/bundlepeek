/**
 * ✏️  YOUR BUSINESS DETAILS — edit this ONE file to rebrand the store.
 * Every page, the footer and all policies read from here.
 *
 * PayFast reviews your website before approving your merchant account. It must show:
 * business name, physical address, phone, email, prices in PKR, and your
 * Return/Exchange/Refund, Shipping, Privacy and Terms pages.
 * Make sure these values are REAL and match your PayFast application exactly.
 */
export const store = {
  name: 'BundlePeak',
  legalName: 'BundlePeak', // exact registered business / sole-proprietor name as in your PayFast application
  ntn: '', // optional: your NTN (National Tax Number) — shown in the footer if filled
  tagline: 'Pakistani fashion, delivered to your door.',
  description:
    'BundlePeak is a Pakistani online clothing store selling women’s lawn, formal and ready-to-wear outfits, men’s shalwar kameez and kurtas, kids’ Eid wear and accessories, delivered nationwide.',
  domain: 'bundlepeak.com',
  email: 'support@bundlepeak.com',
  privacyEmail: 'privacy@bundlepeak.com',
  phone: '+92 300 0000000', // ⚠️ PLACEHOLDER — replace with your real number
  whatsapp: '+92 300 0000000', // ⚠️ PLACEHOLDER
  supportHours: 'Monday–Saturday, 10am–6pm (PKT)',
  address: {
    line1: 'Office 00, Example Plaza', // ⚠️ PLACEHOLDER — replace with your real business address
    line2: 'Main Boulevard, Gulberg III',
    city: 'Lahore',
    region: 'Punjab',
    postalCode: '54000',
    country: 'Pakistan',
  },
  jurisdiction: 'Lahore', // courts for disputes
  currency: 'PKR',
  locale: 'en-PK',

  // Policy settings
  returnWindowDays: 7, // days after delivery to request a return/exchange
  damageReportHours: 48, // hours after delivery to report damaged/wrong items
  refundProcessingDays: '7–14 working days',
  orderProcessingTime: '1–2 working days',
  deliveryTimes: {
    major: '2–4 working days (Lahore, Karachi, Islamabad, Rawalpindi)',
    other: '3–7 working days (rest of Pakistan)',
  },
  minimumAge: 18,
  policiesLastUpdated: 'December 7, 2026',
};

/** True while any placeholder business detail is still in this file (shown as a warning in /admin). */
export const hasPlaceholders = [store.phone, store.whatsapp, store.address.line1].some((v) => /0000000|Example Plaza/.test(v));

export const fullAddress = [
  store.address.line1,
  store.address.line2,
  `${store.address.city} ${store.address.postalCode}`,
  `${store.address.region}, ${store.address.country}`,
]
  .filter(Boolean)
  .join(', ');
