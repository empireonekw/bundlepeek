import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import PaymentBadges from '../components/PaymentBadges';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { money } from '../utils/format';

const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir',
];

interface PayFastForm {
  action: string;
  fields: Record<string, string>;
}

/** Builds a hidden form and submits it — PayFast's hosted checkout requires a browser POST. */
function submitToPayFast({ action, fields }: PayFastForm) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = action;
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export default function Checkout() {
  const { items, subtotal } = useCart();
  const { user } = useAuth();
  const config = useConfig();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', line1: '', line2: '', city: '', province: 'Punjab', postalCode: '' });
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(params.get('failed') ? `Payment was not completed: ${params.get('msg') ?? 'please try again'}. You have not been charged.` : '');

  useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: f.name || user.name, email: f.email || user.email }));
  }, [user]);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const shipping = subtotal >= config.freeShippingThreshold ? 0 : config.shippingFlat;
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payfast = await api<PayFastForm>('/checkout/session', {
        method: 'POST',
        body: {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: { line1: form.line1, line2: form.line2 || undefined, city: form.city, province: form.province, postalCode: form.postalCode },
          acceptTerms: agreed,
        },
      });
      submitToPayFast(payfast); // leaves the site → PayFast hosted payment page
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <div className="container section">
      <h1>Checkout</h1>
      {error && <p className="alert alert-error">{error}</p>}
      <form className="cart-layout" onSubmit={submit}>
        <div className="card form">
          <h2>Contact</h2>
          <label>Full name<input required autoComplete="name" maxLength={100} value={form.name} onChange={set('name')} /></label>
          <div className="two-col">
            <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
            <label>
              Mobile number
              <input type="tel" required autoComplete="tel" placeholder="0300 1234567" value={form.phone} onChange={set('phone')} />
              <span className="hint">For delivery updates and PayFast OTP</span>
            </label>
          </div>
          <h2>Delivery address</h2>
          <label>Street address<input required autoComplete="address-line1" placeholder="House #, street, area" value={form.line1} onChange={set('line1')} /></label>
          <label>Apartment, landmark (optional)<input autoComplete="address-line2" value={form.line2} onChange={set('line2')} /></label>
          <div className="two-col">
            <label>City<input required autoComplete="address-level2" value={form.city} onChange={set('city')} /></label>
            <label>
              Province
              <select value={form.province} onChange={set('province')}>
                {PROVINCES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </label>
            <label>Postal code (optional)<input inputMode="numeric" pattern="\d{5}" maxLength={5} autoComplete="postal-code" value={form.postalCode} onChange={set('postalCode')} /></label>
          </div>
          <p className="small muted">We deliver within Pakistan only. Your details are used only to process and deliver your order — see our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
        </div>

        <aside className="card summary">
          <h3>Order summary</h3>
          {items.map((i) => (
            <div key={i.productId} className="summary-row small"><span>{i.name} <span className="muted">· Qty {i.quantity}</span></span><span>{money(i.price * i.quantity, config.currency)}</span></div>
          ))}
          <div className="summary-row"><span>Subtotal</span><span>{money(subtotal, config.currency)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{shipping === 0 ? 'Free' : money(shipping, config.currency)}</span></div>
          <div className="summary-row total"><span>Total</span><span>{money(subtotal + shipping, config.currency)}</span></div>
          <label className="checkbox">
            <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>
              I agree to the <Link to="/terms" target="_blank">Terms &amp; Conditions</Link>,{' '}
              <Link to="/refund-policy" target="_blank">Return, Exchange &amp; Refund Policy</Link> and{' '}
              <Link to="/privacy-policy" target="_blank">Privacy Policy</Link>.
            </span>
          </label>
          {!config.paymentsEnabled && (
            <p className="alert small">Online payment is temporarily unavailable. Please try again shortly or <Link to="/contact">contact us</Link> to place your order.</p>
          )}
          {config.paymentMode === 'mock' && <p className="alert small">🧪 Test mode: you’ll see a fake PayFast page. No real payment is taken.</p>}
          <button className="btn btn-lg block" disabled={!agreed || loading || !config.paymentsEnabled}>
            {loading ? 'Redirecting to PayFast…' : `Pay ${money(subtotal + shipping, config.currency)} with PayFast`}
          </button>
          <p className="small muted center">🔒 You’ll complete payment on PayFast’s secure page by debit/credit card, bank account or mobile wallet.</p>
          <PaymentBadges compact />
        </aside>
      </form>
    </div>
  );
}
