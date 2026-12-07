import { Link } from 'react-router-dom';
import { fullAddress, store } from '../config/store';

export default function About() {
  return (
    <div className="container narrow section legal">
      <h1>About {store.name}</h1>
      <p className="lead">{store.description}</p>
      <p>
        We started {store.name} with a simple idea: shopping online in Pakistan should be easy, honest and reliable. We put together
        curated bundles and everyday essentials from suppliers we trust, check every order before it ships, and deliver nationwide.
      </p>
      <h2>What we sell</h2>
      <p>Apparel, accessories, home goods and stationery. Every product page lists the price, materials and stock status.</p>
      <h2>How ordering works</h2>
      <ul>
        <li>Browse the <Link to="/shop">shop</Link>, add items to your cart and pay securely through PayFast (debit/credit card, bank account or mobile wallet).</li>
        <li>We pack and dispatch your order within {store.orderProcessingTime} with a tracking number, and deliver anywhere in Pakistan.</li>
        <li>Not happy? You have {store.returnWindowDays} days after delivery to request a return or exchange. See our <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>.</li>
      </ul>
      <h2>Company information</h2>
      <p>
        {store.legalName}
        <br />
        {fullAddress}
        <br />
        <a href={`mailto:${store.email}`}>{store.email}</a> · {store.phone}
      </p>
    </div>
  );
}
