import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { store } from '../config/store';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { money } from '../utils/format';
import CookieNotice from './CookieNotice';
import Footer from './Footer';

export default function Layout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const config = useConfig();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [q, setQ] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/shop?q=${encodeURIComponent(q.trim())}` : '/shop');
  };

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="announcement">
        🇵🇰 Free delivery across Pakistan on orders over {money(config.freeShippingThreshold, config.currency)} · {store.returnWindowDays}-day returns &amp; exchanges
      </div>
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">{store.name}</Link>
          <button className="menu-toggle" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            ☰
          </button>
          <nav className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Main">
            <NavLink to="/shop" end>Shop all</NavLink>
            <Link to={`/shop?category=${encodeURIComponent("Women's Lawn")}`}>Women</Link>
            <Link to={`/shop?category=${encodeURIComponent("Men's Shalwar Kameez")}`}>Men</Link>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
          </nav>
          <form className="search" onSubmit={search} role="search">
            <input type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          </form>
          <div className="header-actions">
            {user ? (
              <>
                {user.role === 'admin' && <Link to="/admin">Admin</Link>}
                <Link to="/account">Account</Link>
                <button className="link-btn" onClick={() => logout().then(() => navigate('/'))}>Sign out</button>
              </>
            ) : (
              <Link to="/login">Sign in</Link>
            )}
            <Link to="/cart" className="cart-link" aria-label={`Cart, ${count} items`}>
              Cart <span className="badge">{count}</span>
            </Link>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <CookieNotice />
    </>
  );
}
