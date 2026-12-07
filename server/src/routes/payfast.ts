import { Router, type Request } from 'express';
import { env } from '../config/env';
import { Order } from '../models/Order';
import { applyPayFastResult, type PayFastResult } from '../services/fulfillment';
import { formatAmount, validationHash } from '../utils/payfast';

const router = Router();

/** PayFast may send results as query string (GET) or form body (POST) — accept both. */
function params(req: Request): PayFastResult {
  const src = { ...(req.query as Record<string, unknown>), ...((req.body ?? {}) as Record<string, unknown>) };
  const pick = (k: string) => (typeof src[k] === 'string' ? (src[k] as string) : undefined);
  return {
    basket_id: pick('basket_id') ?? pick('BASKET_ID'),
    err_code: pick('err_code'),
    err_msg: pick('err_msg'),
    transaction_id: pick('transaction_id'),
    validation_hash: pick('validation_hash'),
    transaction_amount: pick('transaction_amount'),
  };
}

/** Customer is redirected here by PayFast after paying (SUCCESS_URL / FAILURE_URL). */
router.all('/return', async (req, res) => {
  const result = await applyPayFastResult(params(req));
  if (result.ok) {
    const order = await Order.findById(result.order._id).select('+accessToken').lean();
    res.redirect(303, `${env.CLIENT_URL}/checkout/success?order=${result.order.id}&t=${order?.accessToken ?? ''}`);
    return;
  }
  const msg = 'message' in result && result.message ? result.message : 'Payment was not completed.';
  res.redirect(303, `${env.CLIENT_URL}/checkout?failed=1&msg=${encodeURIComponent(msg.slice(0, 200))}`);
});

/** Server-to-server notification from PayFast (CHECKOUT_URL / IPN). */
router.all('/ipn', async (req, res) => {
  const result = await applyPayFastResult(params(req));
  res.status(result.ok || result.reason === 'declined' ? 200 : 400).send(result.ok ? 'OK' : result.reason);
});

// ---------- Local mock gateway (PAYFAST_MODE=mock, development only) ----------
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

router.all('/mock-gateway', async (req, res) => {
  if (env.PAYFAST_MODE !== 'mock' || env.isProd) {
    res.status(404).send('Not found');
    return;
  }
  const f = { ...(req.query as Record<string, string>), ...((req.body ?? {}) as Record<string, string>) };
  const basket = String(f.BASKET_ID ?? '');
  const order = /^[a-f0-9]{24}$/i.test(basket) ? await Order.findById(basket).lean() : null;
  if (!order) {
    res.status(400).send('Unknown basket');
    return;
  }
  const link = (code: string, msg: string) =>
    `/api/payfast/return?${new URLSearchParams({
      basket_id: basket,
      err_code: code,
      err_msg: msg,
      transaction_id: `MOCK-${Date.now()}`,
      transaction_amount: formatAmount(order.total),
      validation_hash: validationHash(basket, code),
    })}`;
  res.send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PayFast (mock)</title></head>
<body style="font-family:system-ui;background:#f4f6f8;display:grid;place-items:center;min-height:100vh;margin:0">
<div style="background:#fff;padding:32px;border-radius:12px;box-shadow:0 4px 24px #0001;max-width:380px;width:100%">
<p style="margin:0 0 4px;color:#c00;font-weight:700;font-size:12px">⚠️ MOCK GATEWAY — NO REAL PAYMENT</p>
<h2 style="margin:0 0 16px">PayFast checkout</h2>
<p>Merchant: <b>${esc(String(f.MERCHANT_NAME ?? ''))}</b><br>Amount: <b>${esc(String(f.CURRENCY_CODE ?? ''))} ${esc(String(f.TXNAMT ?? ''))}</b><br>Basket: ${esc(basket)}</p>
<a href="${esc(link('000', 'Transaction Approved'))}" style="display:block;text-align:center;background:#0a7d32;color:#fff;padding:12px;border-radius:8px;text-decoration:none;margin-bottom:8px">Pay now (simulate success)</a>
<a href="${esc(link('97', 'Transaction declined by issuer'))}" style="display:block;text-align:center;border:1px solid #ccc;color:#333;padding:12px;border-radius:8px;text-decoration:none">Decline (simulate failure)</a>
</div></body></html>`);
});

export default router;
