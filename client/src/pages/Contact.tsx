import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { fullAddress, store } from '../config/store';

const EMPTY = { name: '', email: '', subject: '', orderNumber: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('sending');
    try {
      const body = { ...form, orderNumber: form.orderNumber || undefined, website: form.website || undefined };
      await api('/contact', { method: 'POST', body });
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      setError((err as Error).message);
      setStatus('idle');
    }
  };

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="container section contact">
      <div>
        <h1>Contact us</h1>
        <p className="lead">We’re real people and we’re happy to help with orders, returns or anything else.</p>
        <div className="card">
          <p><strong>Email</strong><br /><a href={`mailto:${store.email}`}>{store.email}</a></p>
          <p><strong>Phone</strong><br /><a href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}>{store.phone}</a></p>
          <p><strong>Hours</strong><br />{store.supportHours}</p>
          <p><strong>Business address</strong><br />{store.legalName}<br />{fullAddress}</p>
          <p className="small muted">We usually reply within 1 business day. For returns, see our <Link to="/refund-policy">Refund Policy</Link>.</p>
        </div>
      </div>
      <form className="card form" onSubmit={submit}>
        <h2>Send a message</h2>
        {status === 'sent' && <p className="alert alert-ok">Thanks! Your message has been sent. We’ll get back to you soon.</p>}
        {error && <p className="alert alert-error">{error}</p>}
        <label>Name<input required maxLength={100} value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Subject<input required maxLength={200} value={form.subject} onChange={set('subject')} /></label>
        <label>Order number (optional)<input maxLength={50} value={form.orderNumber} onChange={set('orderNumber')} /></label>
        <label>Message<textarea required minLength={10} rows={6} value={form.message} onChange={set('message')} /></label>
        {/* Honeypot — hidden from humans, catches bots */}
        <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={set('website')} />
        <p className="small muted">We use your details only to respond to your message. See our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
        <button className="btn" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'}</button>
      </form>
    </div>
  );
}
