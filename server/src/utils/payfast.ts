import crypto from 'crypto';
import { env } from '../config/env';

/**
 * PayFast (APPS Pakistan) hosted checkout.
 *
 * Flow:
 *  1. Server requests an ACCESS_TOKEN (GetAccessToken) for the basket + amount.
 *  2. Browser auto-submits a form to PostTransaction → customer pays on PayFast's page.
 *  3. PayFast redirects the customer to SUCCESS_URL / FAILURE_URL and calls CHECKOUT_URL (IPN)
 *     with err_code, basket_id, transaction_id and validation_hash.
 *  4. We verify validation_hash = SHA256(basket_id|secured_key|merchant_id|err_code) before
 *     marking anything paid.
 *
 * Field names follow PayFast's published merchant integration samples. Confirm them against
 * the Merchant Integration Guide PayFast gives you, and test in PAYFAST_MODE=sandbox first.
 */

export const payfastEnabled = (): boolean =>
  env.PAYFAST_MODE === 'mock' || Boolean(env.PAYFAST_MERCHANT_ID && env.PAYFAST_SECURED_KEY);

const merchantId = () => (env.PAYFAST_MODE === 'mock' ? 'MOCK' : env.PAYFAST_MERCHANT_ID);
const securedKey = () => (env.PAYFAST_MODE === 'mock' ? 'mock-secured-key' : env.PAYFAST_SECURED_KEY);
const baseUrl = () => (env.PAYFAST_MODE === 'live' ? env.PAYFAST_LIVE_URL : env.PAYFAST_SANDBOX_URL);

/** Paisa → PayFast amount string ("1500" for Rs 1,500, "1500.50" when there are paisa). */
export function formatAmount(paisa: number): string {
  return paisa % 100 === 0 ? String(paisa / 100) : (paisa / 100).toFixed(2);
}

/** "YYYY-MM-DD HH:mm:ss" in Pakistan time. */
function orderDate(d = new Date()): string {
  const pkt = new Date(d.getTime() + 5 * 60 * 60 * 1000);
  return pkt.toISOString().replace('T', ' ').slice(0, 19);
}

export function validationHash(basketId: string, errCode: string): string {
  return crypto
    .createHash('sha256')
    .update(`${basketId}|${securedKey()}|${merchantId()}|${errCode}`)
    .digest('hex');
}

export function isSuccessCode(errCode: string | undefined): boolean {
  return errCode === '000' || errCode === '00';
}

async function getAccessToken(basketId: string, amount: string): Promise<string> {
  const res = await fetch(`${baseUrl()}/GetAccessToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      MERCHANT_ID: merchantId(),
      SECURED_KEY: securedKey(),
      BASKET_ID: basketId,
      TXNAMT: amount,
      CURRENCY_CODE: env.CURRENCY,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { ACCESS_TOKEN?: string };
  if (!res.ok || !data.ACCESS_TOKEN) {
    console.error('PayFast GetAccessToken failed', res.status, data);
    throw new Error('Could not start payment with PayFast. Please try again.');
  }
  return data.ACCESS_TOKEN;
}

export interface CheckoutForm {
  action: string;
  fields: Record<string, string>;
}

/** Builds the form the browser POSTs to PayFast's hosted checkout page. */
export async function createCheckoutForm(input: {
  basketId: string;
  amountPaisa: number;
  description: string;
  customerEmail: string;
  customerMobile: string;
}): Promise<CheckoutForm> {
  const amount = formatAmount(input.amountPaisa);
  const apiBase = `${env.CLIENT_URL}/api/payfast`;
  const token = env.PAYFAST_MODE === 'mock' ? 'mock-token' : await getAccessToken(input.basketId, amount);

  const fields: Record<string, string> = {
    MERCHANT_ID: merchantId(),
    MERCHANT_NAME: env.PAYFAST_MERCHANT_NAME,
    TOKEN: token,
    PROCCODE: '00',
    TXNAMT: amount,
    CURRENCY_CODE: env.CURRENCY,
    CUSTOMER_MOBILE_NO: input.customerMobile,
    CUSTOMER_EMAIL_ADDRESS: input.customerEmail,
    SIGNATURE: crypto.randomBytes(16).toString('hex'),
    VERSION: 'BUNDLEPEAK-MERN-1.0',
    TXNDESC: input.description.slice(0, 200),
    SUCCESS_URL: `${apiBase}/return`,
    FAILURE_URL: `${apiBase}/return`,
    BASKET_ID: input.basketId,
    ORDER_DATE: orderDate(),
    CHECKOUT_URL: `${apiBase}/ipn`,
    TRAN_TYPE: 'ECOMM_PURCHASE',
  };

  const action = env.PAYFAST_MODE === 'mock' ? `${apiBase}/mock-gateway` : `${baseUrl()}/PostTransaction`;
  return { action, fields };
}

export function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a.toLowerCase());
  const bb = Buffer.from(b.toLowerCase());
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}
