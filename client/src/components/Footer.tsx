import { Link } from 'react-router-dom';
import { fullAddress, store } from '../config/store';

export default function Footer() {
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
            <a href={`mailto:${store.email}`}>{store.email}</a>
            <br />
            <a href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}>{store.phone}</a>
          </p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/shop">All products</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/account">My account</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/contact">Contact us</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/shipping-policy">Shipping</Link>
          <Link to="/refund-policy">Returns, exchanges &amp; refunds</Link>
          <Link to="/about">About us</Link>
        </div>
        <div>
          <h4>Legal</h4>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>
          <Link to="/cookie-policy">Cookie Policy</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {store.legalName}. All rights reserved.</span>
        <span>🔒 Secure payments by PayFast · Visa · Mastercard · UnionPay · Bank accounts · Mobile wallets</span>
      </div>
    </footer>
  );
}
