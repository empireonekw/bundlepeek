# BundlePeak: MERN + TypeScript E-commerce Store (PayFast Pakistan)

A complete online store for Pakistan: **MongoDB · Express · React · Node**, written fully in **TypeScript**, with **PayFast (APPS, gopayfast.com)** hosted checkout, an admin dashboard, and the policy pages PayFast's merchant review looks for.

```
├── server/          Express 5 + Mongoose + PayFast REST API (TypeScript)
├── client/          React 19 + Vite storefront & admin (TypeScript)
└── package.json     root scripts that run both
```

## Features

**Storefront:** prices in PKR, search, categories, product pages, cart, a checkout page that collects the delivery address (all provinces), PayFast payment, order confirmation, guest checkout.
**Accounts:** HTTP-only cookie login, order history with tracking, change password, download my data, delete my account.
**Admin (`/admin`):** revenue stats, products, orders (status, tracking, customer phone and address), contact messages.
**PayFast:** access token requested server-side, prices always calculated on the server, every result verified with `validation_hash` (SHA-256), amount check, idempotent fulfillment from both the customer redirect and the IPN, automatic stock decrement, plus a **mock gateway** for local testing.
**Policies (Pakistan):** Privacy Policy, Terms & Conditions, Return, Exchange & Refund Policy, Shipping & Delivery Policy, Cookie Policy, Contact, About, FAQ. Business name, address, phone and email are in the footer on every page.
**Security:** bcrypt passwords, HTTP-only cookies, Helmet and CSP, rate limiting, Zod validation everywhere, Pakistani mobile number validation, a honeypot on the contact form.

---

## 1. Run it locally (about 2 minutes)

Requirements: **Node 20+**. MongoDB is optional, because dev mode starts a temporary in-memory database for you.

```bash
npm run install:all
```

```bash
npm run dev
```

- Store: http://localhost:5173
- API: http://localhost:5050/api/health
- Admin: sign in at `/login` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env` (default `admin@example.com` / `ChangeMe123!`, **change this**).

> The first start downloads a local MongoDB binary (~60 MB, one time only). Without `MONGO_URI`, data resets every time the server restarts. That's fine for trying it out. Add a real `MONGO_URI` (free MongoDB Atlas cluster) to keep your data.

## 2. Make it your store

1. **`client/src/config/store.ts`** holds your business name, legal name, email, phone, address, return window and shipping info. Every page and policy reads from this one file.
2. **`client/src/styles.css`** has the colors at the top (`--brand`, `--accent`).
3. **`client/index.html`** has the page title and meta description.
4. **`server/.env`** sets the delivery charge and free-delivery threshold (in paisa: 25000 = Rs 250).
5. Add real products and photos in **/admin → Products** (prices in rupees), then delete or hide the sample ones. Image URLs must be `https://` (Cloudinary, S3, Imgur, etc.).

## 3. Connect PayFast

Payment mode is set by `PAYFAST_MODE` in `server/.env`:

| Mode | What happens |
|---|---|
| `mock` (default) | A fake PayFast page on your own server, so you can test the whole flow with no account. **Development only.** |
| `sandbox` | PayFast's UAT test environment, using the test credentials PayFast sends you. |
| `live` | Real payments. |

To go live:

1. Apply for a merchant account at https://gopayfast.com. They will review your website (see the checklist below).
2. PayFast sends you a **Merchant ID** and **Secured Key** (first for UAT/sandbox, then for live). Put them in `server/.env`:
   ```
   PAYFAST_MODE=sandbox
   PAYFAST_MERCHANT_ID=your-id
   PAYFAST_SECURED_KEY=your-key
   PAYFAST_MERCHANT_NAME=BundlePeak
   ```
3. Give PayFast these URLs if they ask (replace the domain with yours):
   - Success / failure return URL: `https://bundlepeak.com/api/payfast/return`
   - IPN / checkout notification URL: `https://bundlepeak.com/api/payfast/ipn`
4. Place a test order in sandbox mode. Once it's marked **paid** in /admin, switch to `PAYFAST_MODE=live` with your live credentials.

> ⚠️ **Check against PayFast's integration guide.** PayFast's developer docs aren't public. This integration follows their standard hosted-checkout flow: `GetAccessToken` → `PostTransaction` form → `validation_hash = SHA256(basket_id|secured_key|merchant_id|err_code)`. The gateway URLs are in `.env` (`PAYFAST_SANDBOX_URL`, `PAYFAST_LIVE_URL`) and the fields are all in `server/src/utils/payfast.ts`. When PayFast sends your **Merchant Integration Guide**, compare it with that file and **always run a sandbox test first**.

**Refunds:** issue them in the PayFast merchant portal, then set the order status to "refunded" in /admin.

## 4. Getting your PayFast merchant account approved ✅

Before you apply, check:

- [ ] Site is live on **your own domain with HTTPS** (e.g. bundlepeak.com, not localhost).
- [ ] `client/src/config/store.ts` has your **real** business name, physical address, phone and email (the address there now is a **placeholder**), and they **match your PayFast application**. Add your NTN if you have one.
- [ ] **Real products** with clear photos, descriptions and **PKR prices**. Remove the sample products.
- [ ] The footer shows working links to Privacy Policy, Terms & Conditions, Return/Exchange/Refund Policy and Shipping & Delivery Policy.
- [ ] The Contact page shows a working phone, email and address.
- [ ] The return window, delivery times and charges in `store.ts` and `server/.env` match how you actually operate.
- [ ] You sell nothing prohibited by PayFast or the State Bank of Pakistan.

> ⚖️ **About the policies:** they are detailed templates written for a small Pakistani online shop selling physical goods. They are **not legal advice**. Make sure they match how you really run the business, and consider a quick review by a lawyer.

## 5. Deploy

Easiest option: **one server for everything**. Express serves the built React app and the API on the same domain, so cookies and PayFast redirects just work.

**Render / Railway / Fly.io / a VPS:**

- Build command: `npm run install:all && npm run build`
- Start command: `npm start`
- Environment variables (see `server/.env.example`):
  - `NODE_ENV=production`
  - `MONGO_URI`
  - `JWT_SECRET` (48+ random characters)
  - `CLIENT_URL=https://bundlepeak.com`
  - `PAYFAST_MODE=live`
  - `PAYFAST_MERCHANT_ID`
  - `PAYFAST_SECURED_KEY`
  - `PAYFAST_MERCHANT_NAME`
  - `ADMIN_EMAIL`
  - `ADMIN_PASSWORD`
  - plus the store settings (currency, shipping, countries)

Generate a JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**Reusing it for another site:** copy the folder, edit `store.ts`, `styles.css` and `.env` (new database name, new PayFast credentials), and deploy. Every store is independent.

## API reference

All routes are prefixed with `/api`. 🔒 = signed in, 👑 = admin.

| Method | Route | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/config` | Currency, delivery rates, payment mode |
| POST | `/auth/register` | `{ name, email, password, acceptTerms: true }` |
| POST | `/auth/login` | `{ email, password }` sets an HTTP-only cookie |
| POST | `/auth/logout` | Clears the session |
| GET | `/auth/me` | Current user, or `null` |
| PATCH | `/auth/me` 🔒 | `{ name }` |
| POST | `/auth/change-password` 🔒 | `{ currentPassword, newPassword }` |
| GET | `/auth/me/export` 🔒 | Downloads all your data as JSON (GDPR/CCPA access) |
| DELETE | `/auth/me` 🔒 | `{ password }` deletes the account (GDPR/CCPA erasure) |
| GET | `/products` | `?q=&category=&featured=&sort=newest\|price-asc\|price-desc\|name&page=&limit=` |
| GET | `/products/categories` | List of categories |
| GET | `/products/:slug` | One product |
| POST / PUT / DELETE | `/products[/:id]` 👑 | Create / update / delete. Prices are in **paisa** |
| POST | `/checkout/session` | `{ items, customer: { name, email, phone }, address: { line1, city, province, postalCode? }, acceptTerms: true }` returns the PayFast form `{ action, fields }` |
| GET/POST | `/payfast/return` | PayFast success/failure redirect (hash verified) |
| GET/POST | `/payfast/ipn` | PayFast server notification (hash verified) |
| GET | `/orders/mine` 🔒 | My orders |
| GET | `/orders/confirmation/:id?t=` | Order confirmation (random token required) |
| GET | `/orders` 👑 | All orders, `?status=` |
| GET | `/orders/stats` 👑 | Revenue / counts |
| PATCH | `/orders/:id` 👑 | `{ status, trackingNumber }` |
| POST | `/contact` | Contact form |
| GET / PATCH | `/contact[/:id]` 👑 | Read messages / mark handled |

## Good next steps

- **Order SMS/WhatsApp/email:** notify customers when an order is paid or shipped (for example via Twilio, Resend or a local SMS gateway).
- **Cash on Delivery:** popular in Pakistan. Add a COD option on the checkout page that creates the order without PayFast.
- **Image uploads:** add Cloudinary or S3 uploads in the admin instead of pasting URLs.
- **Analytics:** if you add Google Analytics or a Meta Pixel, add an opt-in cookie banner and update the Cookie and Privacy policies.
