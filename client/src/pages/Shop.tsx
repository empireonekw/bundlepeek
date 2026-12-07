import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import type { Paginated, Product } from '../types';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState('');

  const q = params.get('q') ?? '';
  const category = params.get('category') ?? '';
  const sort = params.get('sort') ?? 'newest';
  const page = Number(params.get('page') ?? 1);

  useEffect(() => {
    api<{ categories: string[] }>('/products/categories').then((r) => setCategories(r.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    const qs = new URLSearchParams({ sort, page: String(page), limit: '12' });
    if (q) qs.set('q', q);
    if (category) qs.set('category', category);
    api<Paginated<Product>>(`/products?${qs}`).then(setData).catch((e) => setError(e.message));
  }, [q, category, sort, page]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <div className="container section">
      <div className="section-head">
        <h1>{q ? `Results for “${q}”` : category || 'All products'}</h1>
        <select value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort products">
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name</option>
        </select>
      </div>
      <div className="chips">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => update('category', '')}>All</button>
        {categories.map((c) => (
          <button key={c} className={`chip ${category === c ? 'active' : ''}`} onClick={() => update('category', c)}>{c}</button>
        ))}
        {q && <button className="chip" onClick={() => update('q', '')}>✕ Clear search</button>}
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {!data ? (
        <Spinner />
      ) : data.items.length === 0 ? (
        <p className="empty">No products found.</p>
      ) : (
        <>
          <div className="grid">{data.items.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          {data.pages > 1 && (
            <div className="pagination">
              <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => update('page', String(page - 1))}>← Prev</button>
              <span>Page {data.page} of {data.pages}</span>
              <button className="btn btn-outline btn-sm" disabled={page >= data.pages} onClick={() => update('page', String(page + 1))}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
