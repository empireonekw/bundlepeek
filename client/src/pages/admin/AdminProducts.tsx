import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../../api';
import Spinner from '../../components/Spinner';
import { useConfig } from '../../context/ConfigContext';
import type { Paginated, Product } from '../../types';
import { money } from '../../utils/format';

interface FormState {
  name: string;
  description: string;
  price: string;
  compareAtPrice: string;
  images: string;
  category: string;
  stock: string;
  active: boolean;
  featured: boolean;
}

const EMPTY: FormState = { name: '', description: '', price: '', compareAtPrice: '', images: '', category: '', stock: '0', active: true, featured: false };

const toCents = (v: string) => Math.round(parseFloat(v) * 100);

export default function AdminProducts() {
  const { currency } = useConfig();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [error, setError] = useState('');

  const load = () => api<Paginated<Product>>('/products?all=1&limit=100&sort=name').then((r) => setProducts(r.items));
  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, []);

  const startEdit = (p?: Product) => {
    setError('');
    if (!p) {
      setForm(EMPTY);
      setEditing('new');
      return;
    }
    setForm({
      name: p.name,
      description: p.description,
      price: (p.price / 100).toFixed(2),
      compareAtPrice: p.compareAtPrice ? (p.compareAtPrice / 100).toFixed(2) : '',
      images: p.images.join('\n'),
      category: p.category,
      stock: String(p.stock),
      active: p.active,
      featured: p.featured,
    });
    setEditing(p._id);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const body = {
      name: form.name,
      description: form.description,
      price: toCents(form.price),
      compareAtPrice: form.compareAtPrice ? toCents(form.compareAtPrice) : null,
      images: form.images.split(/[\n,]/).map((s) => s.trim()).filter(Boolean),
      category: form.category,
      stock: parseInt(form.stock, 10) || 0,
      active: form.active,
      featured: form.featured,
    };
    try {
      if (editing === 'new') await api('/products', { method: 'POST', body });
      else await api(`/products/${editing}`, { method: 'PUT', body });
      setEditing(null);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const del = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"? Tip: you can hide it instead by unchecking "Active".`)) return;
    await api(`/products/${p._id}`, { method: 'DELETE' }).catch((e) => setError(e.message));
    await load();
  };

  if (!products) return error ? <p className="alert alert-error">{error}</p> : <Spinner />;

  if (editing) {
    const set = (k: keyof FormState) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
    return (
      <form className="card form" onSubmit={save}>
        <h2>{editing === 'new' ? 'New product' : 'Edit product'}</h2>
        {error && <p className="alert alert-error">{error}</p>}
        <label>Name<input required value={form.name} onChange={set('name')} /></label>
        <label>Description<textarea required rows={5} value={form.description} onChange={set('description')} /></label>
        <div className="two-col">
          <label>Price ({currency.toUpperCase()})<input required type="number" step="1" min="1" value={form.price} onChange={set('price')} /></label>
          <label>Compare-at price (optional)<input type="number" step="1" min="0" value={form.compareAtPrice} onChange={set('compareAtPrice')} /></label>
          <label>Category<input required value={form.category} onChange={set('category')} /></label>
          <label>Stock<input required type="number" min="0" step="1" value={form.stock} onChange={set('stock')} /></label>
        </div>
        <label>
          Images (one per line: https:// URL or a path like /products/name.jpg)
          <textarea rows={3} value={form.images} onChange={set('images')} placeholder="https://…" />
        </label>
        <label className="checkbox"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> <span>Active (visible in store)</span></label>
        <label className="checkbox"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> <span>Featured on home page</span></label>
        <div className="row">
          <button className="btn">Save product</button>
          <button type="button" className="btn btn-outline" onClick={() => setEditing(null)}>Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="section-head"><span className="muted">{products.length} products</span><button className="btn" onClick={() => startEdit()}>+ New product</button></div>
      <div className="table-wrap card">
        <table>
          <thead><tr><th></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.images[0] && <img className="table-thumb" src={p.images[0]} alt="" />}</td>
                <td>{p.name}{p.featured && ' ★'}</td>
                <td>{p.category}</td>
                <td>{money(p.price, currency)}</td>
                <td className={p.stock === 0 ? 'text-danger' : ''}>{p.stock}</td>
                <td>{p.active ? 'Active' : <span className="muted">Hidden</span>}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => startEdit(p)}>Edit</button>
                  <button className="link-btn text-danger" onClick={() => del(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
