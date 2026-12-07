import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';
import { store } from '../config/store';
import { useConfig } from '../context/ConfigContext';
import type { Paginated, Product } from '../types';
import { money } from '../utils/format';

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
            <h1>{store.tagline}</h1>
            <p className="lead">{store.description}</p>
            <div className="row">
              <Link to="/shop" className="btn btn-lg">Shop all products</Link>
              <Link to="/about" className="btn btn-lg btn-outline">Our story</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Featured</h2>
          <Link to="/shop">View all →</Link>
        </div>
        {featured === null ? (
          <Spinner />
        ) : (
          <div className="grid">{featured.map((p) => <ProductCard key={p._id} product={p} />)}</div>
        )}
      </section>

      <section className="container section trust">
        <div>
          <h3>🚚 Nationwide delivery</h3>
          <p className="muted">Free on orders over {money(config.freeShippingThreshold, config.currency)}. Dispatched in {store.orderProcessingTime}.</p>
        </div>
        <div>
          <h3>↩️ {store.returnWindowDays}-day returns &amp; exchanges</h3>
          <p className="muted">Not right? Exchange or return unused items. <Link to="/refund-policy">Details</Link></p>
        </div>
        <div>
          <h3>🔒 Secure checkout</h3>
          <p className="muted">Pay by card, bank account or mobile wallet through PayFast. We never see or store your card details.</p>
        </div>
        <div>
          <h3>💬 Real support</h3>
          <p className="muted">Questions? <Link to="/contact">Contact us</Link> — we reply within 1 business day.</p>
        </div>
      </section>
    </>
  );
}
