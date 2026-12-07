import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useConfig } from '../context/ConfigContext';
import { money } from '../utils/format';

export default function CartPage() {
  const { items, subtotal, setQty, remove } = useCart();
  const config = useConfig();
  const shipping = subtotal >= config.freeShippingThreshold ? 0 : config.shippingFlat;
  const remaining = config.freeShippingThreshold - subtotal;

  if (items.length === 0) {
    return (
      <div className="container narrow section center">
        <h1>Your cart is empty</h1>
        <p className="muted">Looks like you haven’t added anything yet.</p>
        <Link to="/shop" className="btn">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="container section">
      <h1>Your cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {items.map((i) => (
            <div key={i.productId} className="cart-item">
              <Link to={`/product/${i.slug}`} className="cart-thumb">{i.image && <img src={i.image} alt={i.name} />}</Link>
              <div className="grow">
                <Link to={`/product/${i.slug}`}><strong>{i.name}</strong></Link>
                <div className="muted small">{money(i.price, config.currency)} each</div>
                <button className="link-btn small" onClick={() => remove(i.productId)}>Remove</button>
              </div>
              <select value={i.quantity} onChange={(e) => setQty(i.productId, Number(e.target.value))} aria-label={`Quantity for ${i.name}`}>
                {Array.from({ length: Math.max(1, Math.min(i.stock, 20)) }, (_, n) => n + 1).map((n) => <option key={n}>{n}</option>)}
              </select>
              <strong className="line-total">{money(i.price * i.quantity, config.currency)}</strong>
            </div>
          ))}
        </div>
        <aside className="card summary">
          <h3>Order summary</h3>
          <div className="summary-row"><span>Subtotal</span><span>{money(subtotal, config.currency)}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? 'Free' : money(shipping, config.currency)}</span></div>
          <div className="summary-row muted small"><span>Taxes</span><span>Included in prices</span></div>
          <div className="summary-row total"><span>Total</span><span>{money(subtotal + shipping, config.currency)}</span></div>
          {remaining > 0 && <p className="small muted">Add {money(remaining, config.currency)} more for free delivery.</p>}
          <Link to="/checkout" className="btn btn-lg block">Proceed to checkout</Link>
          <p className="small muted center">🔒 Pay securely by card, bank account or mobile wallet via PayFast.</p>
        </aside>
      </div>
    </div>
  );
}
