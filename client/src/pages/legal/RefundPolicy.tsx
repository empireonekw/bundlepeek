import { Link } from 'react-router-dom';
import LegalPage from '../../components/LegalPage';
import { fullAddress, store } from '../../config/store';

export default function RefundPolicy() {
  return (
    <LegalPage title="Return, Exchange & Refund Policy">
      <p className="callout">
        <strong>In short:</strong> you can request a <strong>return or exchange within {store.returnWindowDays} days of delivery</strong> for
        unused items in their original packaging. Damaged, defective or wrong items must be reported within{' '}
        <strong>{store.damageReportHours} hours</strong> of delivery and are replaced or refunded at no cost to you. Approved refunds are sent
        back to your <strong>original payment method through PayFast</strong>.
      </p>

      <h2>1. Eligibility for returns and exchanges</h2>
      <p>You may request a return or exchange within {store.returnWindowDays} days of the delivery date if the item is:</p>
      <ul>
        <li>unused, unwashed and in the same condition you received it;</li>
        <li>in its original packaging, with all tags, accessories, manuals and free gifts (if any) included;</li>
        <li>accompanied by your order number or proof of purchase.</li>
      </ul>
      <p>We inspect every returned item. If it does not meet these conditions, we may decline the return and send the item back to you.</p>

      <h2>2. Items that cannot be returned or exchanged</h2>
      <ul>
        <li>Items marked “Final sale” or “Non-returnable” on the product page;</li>
        <li>Personal care, hygiene, beauty or intimate items once the seal or packaging has been opened;</li>
        <li>Personalized or custom-made items;</li>
        <li>Gift cards and vouchers;</li>
        <li>Items damaged through misuse, accident or normal wear after delivery.</li>
      </ul>
      <p>These exclusions do not apply if the item arrives damaged, defective or different from what you ordered (see section 3).</p>

      <h2>3. Damaged, defective or incorrect items</h2>
      <p>
        If your order arrives damaged, defective, incomplete or is not what you ordered, contact us within{' '}
        <strong>{store.damageReportHours} hours of delivery</strong> with your order number and clear photos (an unboxing video helps us
        resolve it fastest). We will arrange pickup or a prepaid return at our cost and, at your choice, send a <strong>replacement</strong> or
        give you a <strong>full refund</strong>, including the delivery charge.
      </p>
      <p>Please check the parcel at the time of delivery. If the outer packaging is clearly damaged or tampered with, note it with the courier or refuse delivery and contact us.</p>

      <h2>4. Exchanges</h2>
      <ul>
        <li>You can exchange an item for a different size, color or variant of the same product, subject to stock availability.</li>
        <li>If the new item costs more, you pay the difference; if it costs less, we refund the difference to your original payment method.</li>
        <li>For change-of-mind exchanges, you pay the courier cost of sending the item back to us; we cover delivery of the replacement once.</li>
        <li>If the item you want is out of stock, we will offer a refund instead.</li>
      </ul>

      <h2>5. How to request a return or exchange</h2>
      <ol>
        <li>
          Contact us within {store.returnWindowDays} days of delivery by email at <a href={`mailto:${store.email}`}>{store.email}</a>, by
          phone/WhatsApp at {store.phone}, or through our <Link to="/contact">contact form</Link>. Include your order number, the item(s) and
          whether you want a return or an exchange.
        </li>
        <li>We will reply within 1–2 working days with a return authorization and instructions (pickup or the return address).</li>
        <li>Pack the item securely in its original packaging. We recommend a trackable courier service.</li>
      </ol>
      <p>Please do not send items back without contacting us first. Unauthorized returns may be delayed or refused.</p>

      <h2>6. Refunds</h2>
      <ul>
        <li>Once we receive and inspect your return, we will email or message you to confirm whether the refund is approved.</li>
        <li>
          Approved refunds are processed within <strong>3 working days</strong> and paid back to your <strong>original payment method</strong>
          (the same card, bank account or wallet used to pay) through our payment processor, PayFast. We do not issue cash refunds for
          online payments.
        </li>
        <li>
          After we process it, the refund usually takes <strong>{store.refundProcessingDays}</strong> to appear in your account, depending on
          your bank or card issuer.
        </li>
        <li>
          <strong>Delivery charges</strong> are refunded only if the return is due to our error (damaged, defective or incorrect item). For
          change-of-mind returns, the original delivery charge and the return courier cost are not refundable.
        </li>
        <li>Partial refunds may be given for items returned incomplete, used or not in their original condition.</li>
      </ul>
      <p>
        If you haven’t received an approved refund after {store.refundProcessingDays}, first check with your bank, then contact us and we will
        share the refund reference from PayFast.
      </p>

      <h2>7. Order cancellations</h2>
      <ul>
        <li>You can cancel your order free of charge <strong>before it is dispatched</strong>. Contact us as soon as possible with your order number.</li>
        <li>Cancelled paid orders are refunded in full to the original payment method, on the timeline above.</li>
        <li>Once dispatched, an order can no longer be cancelled, but you can return it under this policy.</li>
        <li>
          We may cancel an order if an item is out of stock, a pricing error occurs, the delivery address cannot be served, or the payment is
          flagged as suspicious. In that case you receive a full refund.
        </li>
      </ul>

      <h2>8. Failed or duplicate payments</h2>
      <p>
        If money was deducted from your account but your order was not confirmed, or you were charged twice, contact us with the transaction
        details. Once confirmed with PayFast, we will either confirm your order or refund the amount in full. Most failed transactions are
        automatically reversed by the bank within a few working days.
      </p>

      <h2>9. Chargebacks and disputes</h2>
      <p>
        Please contact us before raising a dispute with your bank. We resolve most issues within a few days. Filing a chargeback for an order
        that was delivered as described, without first contacting us, may lead to the account being suspended.
      </p>

      <h2>10. Your legal rights</h2>
      <p>This policy does not limit any rights you have under the consumer protection laws applicable in your province of Pakistan.</p>

      <h2>11. Contact</h2>
      <p>
        {store.legalName} · {fullAddress}
        <br />
        <a href={`mailto:${store.email}`}>{store.email}</a> · {store.phone} · {store.supportHours}
      </p>
    </LegalPage>
  );
}
