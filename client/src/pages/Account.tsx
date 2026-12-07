import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, apiUrl } from '../api';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import type { Order } from '../types';
import { date, money, shortId } from '../utils/format';

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [name, setName] = useState(user?.name ?? '');
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [deletePw, setDeletePw] = useState('');
  const [msg, setMsg] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    api<{ orders: Order[] }>('/orders/mine').then((r) => setOrders(r.orders)).catch(() => setOrders([]));
  }, []);

  const run = async (fn: () => Promise<void>, okText: string) => {
    setMsg(null);
    try {
      await fn();
      setMsg({ type: 'ok', text: okText });
    } catch (e) {
      setMsg({ type: 'error', text: (e as Error).message });
    }
  };

  const saveName = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const r = await api<{ user: typeof user }>('/auth/me', { method: 'PATCH', body: { name } });
      setUser(r.user);
    }, 'Profile updated');
  };

  const changePassword = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      await api('/auth/change-password', { method: 'POST', body: pw });
      setPw({ currentPassword: '', newPassword: '' });
    }, 'Password changed');
  };

  const deleteAccount = (e: FormEvent) => {
    e.preventDefault();
    if (!confirm('Permanently delete your account? This cannot be undone.')) return;
    run(async () => {
      await api('/auth/me', { method: 'DELETE', body: { password: deletePw } });
      await logout();
      navigate('/');
    }, 'Account deleted');
  };

  if (!user) return null;

  return (
    <div className="container section">
      <h1>Hi, {user.name.split(' ')[0]}</h1>
      {msg && <p className={`alert ${msg.type === 'error' ? 'alert-error' : 'alert-ok'}`}>{msg.text}</p>}

      <section className="card">
        <h2>Order history</h2>
        {orders === null ? (
          <Spinner />
        ) : orders.length === 0 ? (
          <p className="muted">No orders yet. <Link to="/shop">Start shopping →</Link></p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td>#{shortId(o._id)}</td>
                    <td>{date(o.createdAt)}</td>
                    <td>{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                    <td>{money(o.total, o.currency)}</td>
                    <td>
                      <span className={`status status-${o.status}`}>{o.status}</span>
                      {o.trackingNumber && <div className="small muted">Tracking: {o.trackingNumber}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="two-col">
        <section className="card">
          <h2>Profile</h2>
          <form className="form" onSubmit={saveName}>
            <label>Name<input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>Email<input value={user.email} disabled /></label>
            <button className="btn">Save</button>
          </form>
        </section>
        <section className="card">
          <h2>Change password</h2>
          <form className="form" onSubmit={changePassword}>
            <label>Current password<input type="password" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></label>
            <label>New password<input type="password" autoComplete="new-password" minLength={8} required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></label>
            <button className="btn">Update password</button>
          </form>
        </section>
      </div>

      <section className="card">
        <h2>Privacy &amp; data</h2>
        <p className="muted">
          You can download a copy of your personal data or permanently delete your account at any time. See our{' '}
          <Link to="/privacy-policy">Privacy Policy</Link> for details.
        </p>
        <a className="btn btn-outline" href={apiUrl('/auth/me/export')} download>Download my data (JSON)</a>
        <form className="form danger-zone" onSubmit={deleteAccount}>
          <h3>Delete account</h3>
          <p className="small muted">
            Your profile is erased. Order records are kept without being linked to you, because tax and accounting laws require it.
          </p>
          <label>Confirm with your password<input type="password" required value={deletePw} onChange={(e) => setDeletePw(e.target.value)} /></label>
          <button className="btn btn-danger">Delete my account</button>
        </form>
      </section>
    </div>
  );
}
