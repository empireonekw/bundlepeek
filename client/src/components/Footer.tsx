import { Link } from 'react-router-dom';
import { fullAddress, store } from '../config/store';
import PaymentBadges from './PaymentBadges';

export default function Footer() {
  const tel = (n: string) => n.replace(/[^+\d]/g, '');
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo">{store.name}</div>
          <p className="muted">{store.tagline}</p>
          <p className="small">
            <strong>{store.legalName}</strong>
            {store.ntn && <> · NTN {store.ntn}</>}
            <br />
            {fullAddress}
            <br />
            📞 <a href={`tel:${tel(store.phone)}`}>{store.phone}</a>
            <br />
            💬 <a href={`https://wa.me/${tel(store.whatsapp).replace('+', '')}`} target="_blank" rel="noreferrer">WhatsApp {store.whatsapp}</a>
            <br />
            ✉️ <a href={`mailto:${store.email}`}>{store.email}</a>
            <br />
            🕘 {store.supportHours}
          </p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to={`/shop?category=${encodeURIComponent("Women's Lawn")}`}>Women’s Lawn</Link>
          <Link to={`/shop?category=${encodeURIComponent("Women's Formal")}`}>Formal Wear</Link>
          <Link to={`/shop?category=${encodeURIComponent("Men's Shalwar Kameez")}`}>Men</Link>
          <Link to="/shop?category=Kids">Kids</Link>
          <Link to="/shop">All products</Link>
        </div>
        <div>
          <h4>Customer care</h4>
          <Link to="/contact">Contact us</Link>
          <Link to="/size-guide">Size guide</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/shipping-policy">Shipping &amp; delivery</Link>
          <Link to="/refund-policy">Returns, exchanges &amp; refunds</Link>
          <Link to="/account">My account &amp; orders</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About us</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>
          <Link to="/cookie-policy">Cookie Policy</Link>
        </div>
      </div>
      <div className="container footer-pay">
        <span>We accept</span>
        <PaymentBadges />
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {store.legalName}. All rights reserved.</span>
        <span>All prices are in Pakistani Rupees (PKR) and include applicable taxes.</span>
      </div>
    </footer>
  );
}
