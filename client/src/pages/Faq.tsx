import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { store } from '../config/store';
import { useConfig } from '../context/ConfigContext';
import { money } from '../utils/format';

const faqs = (freeOver: string, flat: string): { q: string; a: ReactNode }[] => [
  { q: 'Where do you deliver?', a: <>We deliver to all cities in Pakistan. See our <Link to="/shipping-policy">Shipping &amp; Delivery Policy</Link>.</> },
  { q: 'How long does delivery take?', a: <>Orders are dispatched within {store.orderProcessingTime}. Delivery takes {store.deliveryTimes.major}, or {store.deliveryTimes.other}.</> },
  { q: 'How much is delivery?', a: <>{flat} per order, and free on orders over {freeOver}.</> },
  { q: 'Which payment methods do you accept?', a: <>We accept Visa, Mastercard and UnionPay debit/credit cards, direct bank account payments and mobile wallets, all processed securely through PayFast.</> },
  { q: 'Is my payment information safe?', a: <>Yes. You enter your card or account details on PayFast’s secure payment page, never on our website. We never see or store your full card number.</> },
  { q: 'Can I return or exchange an item?', a: <>Yes. Request a return or exchange within {store.returnWindowDays} days of delivery for unused items in original packaging. See our <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>.</> },
  { q: 'My item arrived damaged or wrong. What should I do?', a: <>Contact us within {store.damageReportHours} hours of delivery with photos or an unboxing video and we’ll replace it or refund you at no extra cost.</> },
  { q: 'How long does a refund take?', a: <>Once approved, refunds go back to your original payment method through PayFast. It usually takes {store.refundProcessingDays} to show in your account, depending on your bank.</> },
  { q: 'Do I need an account to order?', a: <>No, you can check out as a guest. An account lets you see your order history and tracking.</> },
  { q: 'Can I cancel my order?', a: <>Yes, free of charge until it is dispatched. <Link to="/contact">Contact us</Link> as soon as possible.</> },
  { q: 'How do I delete my data?', a: <>Go to <Link to="/account">My Account → Privacy &amp; data</Link>, or email <a href={`mailto:${store.privacyEmail}`}>{store.privacyEmail}</a>.</> },
];

export default function Faq() {
  const config = useConfig();
  const FAQS = faqs(money(config.freeShippingThreshold, config.currency), money(config.shippingFlat, config.currency));
  return (
    <div className="container narrow section">
      <h1>Frequently asked questions</h1>
      <div className="faq">
        {FAQS.map((f) => (
          <details key={f.q} className="card">
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
      <p className="center muted">Still have questions? <Link to="/contact">Contact us</Link>.</p>
    </div>
  );
}
