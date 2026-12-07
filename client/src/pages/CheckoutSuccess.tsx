import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Spinner from '../components/Spinner';
import { store } from '../config/store';
import { useCart } from '../context/CartContext';
import type { Order } from '../types';
import { money, shortId } from '../utils/format';

export default function CheckoutSuccess() {
  const [params] = useSearchParams();
  const { clear } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const orderId = params.get('order');
  const token = params.get('t');

  useEffect(() => {
    if (!orderId || !token) return setError('Missing order details.');
    api<{ order: Order }>(`/orders/confirmation/${encodeURIComponent(orderId)}?t=${encodeURIComponent(token)}`)
      .then((r) => {
        setOrder(r.order);
        if (r.order.status !== 'pending') clear();
      })
      .catch((e) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, token]);

  if (error) return <div className="container narrow section"><p className="alert alert-error">{error}</p></div>;
  if (!order) return <Spinner />;

  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  return (
    <div className="container narrow section">
      <div className="center">
        <div className="success-icon">✓</div>
        <h1>{order.status === 'pending' ? 'Payment processing…' : 'Thank you for your order!'}</h1>
        <p className="muted">
          Order <strong>#{shortId(order._id)}</strong>
          {order.email && <> · Confirmation details: <strong>{order.email}</strong></>}
        </p>
      </div>
      <div className="card summary">
        <div className="summary-row"><strong>Items ordered</strong><span className="muted">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span></div>
        {order.items.map((i) => (
          <div key={i.product} className="order-line">
            {i.image ? <img src={i.image} alt="" className="order-line-img" /> : <div className="order-line-img" />}
            <div className="grow">
              <div><strong>{i.name}</strong></div>
              <div className="small muted">Qty: <strong className="qty-pill">{i.quantity}</strong> × {money(i.price, order.currency)}</div>
            </div>
            <strong>{money(i.price * i.quantity, order.currency)}</strong>
          </div>
        ))}
        <div className="summary-row"><span>Subtotal</span><span>{money(order.subtotal, order.currency)}</span></div>
        <div className="summary-row"><span>Delivery</span><span>{order.shipping ? money(order.shipping, order.currency) : 'Free'}</span></div>
        <div className="summary-row total"><span>Total paid</span><span>{money(order.total, order.currency)}</span></div>
      </div>
      <p className="center muted">
        Orders are dispatched within {store.orderProcessingTime} and you’ll receive a tracking number by SMS/email. Questions? <Link to="/contact">Contact us</Link>.
      </p>
      <div className="center"><Link to="/shop" className="btn">Continue shopping</Link></div>
    </div>
  );
}
