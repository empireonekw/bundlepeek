import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import PaymentBadges from '../components/PaymentBadges';
import Spinner from '../components/Spinner';
import { store } from '../config/store';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import type { Product } from '../types';
import { money } from '../utils/format';
import NotFound from './NotFound';

export default function ProductPage() {
  const { slug } = useParams();
  const { add } = useCart();
  const { currency } = useConfig();
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setProduct(undefined);
    setImgIdx(0);
    api<{ product: Product }>(`/products/${slug}`).then((r) => setProduct(r.product)).catch(() => setProduct(null));
  }, [slug]);

  if (product === undefined) return <Spinner />;
  if (product === null) return <NotFound />;

  const soldOut = product.stock <= 0;
  const maxQty = Math.min(product.stock, 20);

  return (
    <div className="container section product-page">
      <div className="gallery">
        <div className="gallery-main">
          {product.images[imgIdx] ? <img src={product.images[imgIdx]} alt={product.name} /> : <div className="img-placeholder" />}
        </div>
        {product.images.length > 1 && (
          <div className="thumbs">
            {product.images.map((src, i) => (
              <button key={src} className={i === imgIdx ? 'active' : ''} onClick={() => setImgIdx(i)} aria-label={`Image ${i + 1}`}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="product-details">
        <Link to={`/shop?category=${encodeURIComponent(product.category)}`} className="muted small">{product.category}</Link>
        <h1>{product.name}</h1>
        <div className="price price-lg">
          {money(product.price, currency)}
          {product.compareAtPrice && product.compareAtPrice > product.price && <s className="muted">{money(product.compareAtPrice, currency)}</s>}
        </div>
        <p className="description">{product.description}</p>
        <p className={soldOut ? 'stock out' : 'stock'}>
          {soldOut ? 'Sold out' : product.stock <= 5 ? `Only ${product.stock} left in stock` : 'In stock — ready to ship'}
        </p>
        {!soldOut && (
          <div className="row">
            <label className="qty">
              <span className="sr-only">Quantity</span>
              <select value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                {Array.from({ length: maxQty }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button
              className="btn btn-lg grow"
              onClick={() => {
                add(product, qty);
                setAdded(true);
                setTimeout(() => setAdded(false), 2000);
              }}
            >
              {added ? '✓ Added to cart' : 'Add to cart'}
            </button>
          </div>
        )}
        {added && <p><Link to="/cart">Go to cart →</Link></p>}
        <ul className="perks">
          <li>🚚 Dispatched in {store.orderProcessingTime} · delivered nationwide · <Link to="/shipping-policy">Delivery info</Link></li>
          <li>↩️ {store.returnWindowDays}-day returns &amp; exchanges · <Link to="/refund-policy">Policy</Link></li>
          <li>📏 Not sure about size? <Link to="/size-guide">See size guide</Link></li>
          <li>🔒 Secure payment via PayFast (cards, bank accounts, wallets)</li>
        </ul>
        <PaymentBadges compact />
      </div>
    </div>
  );
}
