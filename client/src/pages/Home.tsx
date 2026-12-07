import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import PaymentBadges from '../components/PaymentBadges';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import { store } from '../config/store';
import { useConfig } from '../context/ConfigContext';
import type { Paginated, Product } from '../types';
import { money } from '../utils/format';

const CATEGORIES = [
  { label: 'Women’s Lawn', category: "Women's Lawn", image: '/products/lawn-3pc-embroidered.svg' },
  { label: 'Formal Wear', category: "Women's Formal", image: '/products/chiffon-formal-suit.svg' },
  { label: 'Men’s Shalwar Kameez', category: "Men's Shalwar Kameez", image: '/products/men-shalwar-kameez.svg' },
  { label: 'Kids', category: 'Kids', image: '/products/kids-eid-kurta.svg' },
];

export default function Home() {
  const config = useConfig();
  const [featured, setFeatured] = useState<Product[] | null>(null);

  useEffect(() => {
    api<Paginated<Product>>('/products?featured=true&limit=8').then((r) => setFeatured(r.items)).catch(() => setFeatured([]));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <span className="eyebrow">New season · Lawn &amp; Formal Collection</span>
            <h1>{store.tagline}</h1>
            <p className="lead">{store.description}</p>
            <div className="row">
              <Link to="/shop" className="btn btn-lg">Shop the collection</Link>
              <Link to="/size-guide" className="btn btn-lg btn-outline">Size guide</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <img src="/products/lawn-3pc-embroidered.svg" alt="" />
            <img src="/products/men-kurta-pajama.svg" alt="" />
          </div>
        </div>
      </section>

      <section className="trust-bar">
        <div className="container trust-bar-inner">
          <span>🚚 Nationwide delivery · free over {money(config.freeShippingThreshold, config.currency)}</span>
          <span>↩️ {store.returnWindowDays}-day exchanges &amp; returns</span>
          <span>🔒 Secure payments via PayFast</span>
          <span>💬 Support {store.supportHours.split(',')[0]}</span>
        </div>
      </section>

      <section className="container section">
        <div className="section-head"><h2>Shop by category</h2></div>
        <div className="categories">
          {CATEGORIES.map((c) => (
            <Link key={c.category} to={`/shop?category=${encodeURIComponent(c.category)}`} className="category-tile">
              <img src={c.image} alt="" />
              <span>{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section pt-0">
        <div className="section-head">
          <h2>Featured</h2>
          <Link to="/shop">View all →</Link>
        </div>
        {featured === null ? <Spinner /> : <div className="grid">{featured.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
      </section>

      <section className="container section trust">
        <div>
          <h3>Genuine fabric details</h3>
          <p className="muted">Every product lists the fabric, piece count and length, so you know exactly what arrives.</p>
        </div>
        <div>
          <h3>Fast dispatch</h3>
          <p className="muted">In-stock orders leave our warehouse within {store.orderProcessingTime}, with courier tracking by SMS.</p>
        </div>
        <div>
          <h3>Easy exchanges</h3>
          <p className="muted">Wrong size or colour? Exchange within {store.returnWindowDays} days. <Link to="/refund-policy">See policy</Link></p>
        </div>
        <div>
          <h3>Pay your way</h3>
          <p className="muted">Debit/credit card, bank account or mobile wallet, processed securely by PayFast.</p>
          <PaymentBadges compact />
        </div>
      </section>
    </>
  );
}
