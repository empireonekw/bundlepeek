import { Link } from 'react-router-dom';
import { useConfig } from '../context/ConfigContext';
import type { Product } from '../types';
import { money } from '../utils/format';

export default function ProductCard({ product }: { product: Product }) {
  const { currency } = useConfig();
  const soldOut = product.stock <= 0;
  return (
    <Link to={`/product/${product.slug}`} className="card product-card">
      <div className="product-img">
        {product.images[0] ? <img src={product.images[0]} alt={product.name} loading="lazy" /> : <div className="img-placeholder" />}
        {soldOut && <span className="tag tag-dark">Sold out</span>}
        {!soldOut && product.compareAtPrice && product.compareAtPrice > product.price && <span className="tag">Sale</span>}
      </div>
      <div className="product-info">
        <span className="muted small">{product.category}</span>
        <h3>{product.name}</h3>
        <div className="price">
          {money(product.price, currency)}
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <s className="muted">{money(product.compareAtPrice, currency)}</s>
          )}
        </div>
      </div>
    </Link>
  );
}
