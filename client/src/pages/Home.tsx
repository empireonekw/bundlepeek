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

/** Free Unsplash License photos (see server/src/seed.ts for credits). Replace with your own shoots. */
const photo = (id: string, w = 600) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${Math.round((w * 4) / 3)}&fit=crop&crop=faces,center&auto=format&q=80`;

const CATEGORIES = [
  { label: 'Lawn Suits', category: 'Lawn Suits', image: photo('1776436817748-f8e10a7e75b0') },
  { label: 'Embroidered & Formal', category: 'Embroidered & Formal Suits', image: photo('1773439878533-77383b20577c') },
  { label: 'Ready-to-Wear', category: 'Ready-to-Wear Suits', image: photo('1745313452052-0e4e341f326c') },
  { label: 'Men’s Suits', category: "Men's Kurta & Waistcoat Suits", image: photo('1767775498862-d4740ce574ce') },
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
            <img src={photo('1759840278381-bf7d5e332050', 500)} alt="" />
            <img src={photo('1774267230662-575d1f4ec1bd', 500)} alt="" />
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
