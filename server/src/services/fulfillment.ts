import { Order } from '../models/Order';
import { Product } from '../models/Product';
import { isSuccessCode, safeEqualHex, validationHash } from '../utils/payfast';

export interface PayFastResult {
  basket_id?: string;
  err_code?: string;
  err_msg?: string;
  transaction_id?: string;
  validation_hash?: string;
  transaction_amount?: string;
}

/**
 * Applies a PayFast result (from the customer redirect or the IPN) to an order.
 * - Rejects anything whose validation_hash doesn't match (forged / tampered).
 * - Idempotent: stock is only decremented on the single pending → paid transition.
 */
export async function applyPayFastResult(p: PayFastResult) {
  if (!p.basket_id || !p.err_code || !p.validation_hash) return { ok: false as const, reason: 'missing-params' };
  if (!/^[a-f0-9]{24}$/i.test(p.basket_id)) return { ok: false as const, reason: 'bad-basket' };
  if (!safeEqualHex(validationHash(p.basket_id, p.err_code), p.validation_hash)) {
    console.warn('⚠️  PayFast validation_hash mismatch for basket', p.basket_id);
    return { ok: false as const, reason: 'bad-hash' };
  }

  const order = await Order.findById(p.basket_id);
  if (!order) return { ok: false as const, reason: 'no-order' };

  if (!isSuccessCode(p.err_code)) {
    if (order.status === 'pending') {
      order.status = 'cancelled';
      order.paymentMessage = p.err_msg?.slice(0, 300);
      await order.save();
    }
    return { ok: false as const, reason: 'declined', order, message: p.err_msg };
  }

  // Amount check (when PayFast sends it): never mark paid for less than the order total.
  if (p.transaction_amount && Math.round(parseFloat(p.transaction_amount) * 100) < order.total) {
    console.warn('⚠️  PayFast amount lower than order total', p.basket_id, p.transaction_amount);
    return { ok: false as const, reason: 'amount-mismatch', order };
  }

  const paid = await Order.findOneAndUpdate(
    { _id: order._id, status: { $in: ['pending', 'cancelled'] } },
    { status: 'paid', paidAt: new Date(), payfastTransactionId: p.transaction_id, $unset: { paymentMessage: 1 } },
    { returnDocument: 'after' },
  );
  if (paid) {
    await Product.bulkWrite(
      paid.items.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: [{ $set: { stock: { $max: [0, { $subtract: ['$stock', item.quantity] }] } } }],
        },
      })),
    );
    return { ok: true as const, order: paid };
  }
  return { ok: true as const, order: (await Order.findById(order._id))! };
}
