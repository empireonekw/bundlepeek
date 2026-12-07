import { useEffect, useState } from 'react';
import { api } from '../../api';
import Spinner from '../../components/Spinner';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../../types';
import { date, money, shortId } from '../../utils/format';

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<OrderStatus | ''>('');
  const [error, setError] = useState('');

  const load = () => {
    setOrders(null);
    api<{ orders: Order[] }>(`/orders?limit=100${filter ? `&status=${filter}` : ''}`)
      .then((r) => setOrders(r.orders))
      .catch((e) => setError(e.message));
  };
  useEffect(load, [filter]);

  const update = async (id: string, body: { status?: OrderStatus; trackingNumber?: string }) => {
    try {
      const r = await api<{ order: Order }>(`/orders/${id}`, { method: 'PATCH', body });
      setOrders((prev) => prev?.map((o) => (o._id === id ? { ...o, ...r.order, user: o.user } : o)) ?? null);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <div className="section-head">
        <select value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | '')} aria-label="Filter by status">
          <option value="">All (excluding abandoned)</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="small muted">Issue refunds in your PayFast merchant portal, then set the order to “refunded” here.</span>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {!orders ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <p className="empty">No orders yet.</p>
      ) : (
        <div className="orders-admin">
          {orders.map((o) => (
            <details key={o._id} className="card order-row">
              <summary>
                <strong>#{shortId(o._id)}</strong>
                <span>{date(o.createdAt)}</span>
                <span>{o.shippingAddress?.name ?? o.email ?? 'Guest'}</span>
                <strong>{money(o.total, o.currency)}</strong>
                <span className={`status status-${o.status}`}>{o.status}</span>
              </summary>
              <div className="order-body">
                <div>
                  <h4>Items</h4>
                  {o.items.map((i) => <div key={i.product}>{i.name} × {i.quantity} — {money(i.price * i.quantity, o.currency)}</div>)}
                  <div className="muted small">Shipping: {money(o.shipping, o.currency)}</div>
                </div>
                <div>
                  <h4>Ship to</h4>
                  {o.shippingAddress ? (
                    <address>
                      {o.shippingAddress.name}<br />{o.shippingAddress.line1}<br />
                      {o.shippingAddress.line2 && <>{o.shippingAddress.line2}<br /></>}
                      {o.shippingAddress.city} {o.shippingAddress.postalCode}<br />{o.shippingAddress.province}, {o.shippingAddress.country}
                    </address>
                  ) : <span className="muted">—</span>}
                  <div className="small">{o.phone && <>📞 <a href={`tel:${o.phone}`}>{o.phone}</a><br /></>}{o.email && <>✉️ <a href={`mailto:${o.email}`}>{o.email}</a></>}</div>
                </div>
                <div className="form">
                  <label>Status
                    <select value={o.status} onChange={(e) => update(o._id, { status: e.target.value as OrderStatus })}>
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <label>Tracking number
                    <input defaultValue={o.trackingNumber ?? ''} onBlur={(e) => e.target.value !== (o.trackingNumber ?? '') && update(o._id, { trackingNumber: e.target.value })} />
                  </label>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
