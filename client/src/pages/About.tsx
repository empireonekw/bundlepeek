import { Link } from 'react-router-dom';
import { fullAddress, store } from '../config/store';

export default function About() {
  return (
    <div className="container narrow section legal">
      <h1>About {store.name}</h1>
      <p className="lead">{store.description}</p>
      <p>
        {store.name} started with a simple idea: buying clothes online in Pakistan should be easy, honest and reliable. We stock lawn, chiffon,
        khaddar and cotton outfits for women, shalwar kameez and kurtas for men, and festive wear for kids. Each product page shows the real
        fabric details, piece count and size, so you know exactly what you’re getting.
      </p>
      <h2>What we sell</h2>
      <ul>
        <li><strong>Women:</strong> unstitched lawn 2-piece and 3-piece suits, formal chiffon suits, ready-to-wear kurtis and winter khaddar.</li>
        <li><strong>Men:</strong> wash &amp; wear shalwar kameez, kurta pajama and waistcoats.</li>
        <li><strong>Kids:</strong> kurta shalwar sets for Eid and occasions.</li>
        <li><strong>Accessories:</strong> dupattas and footwear.</li>
      </ul>
      <p>All products are in stock and ship from our warehouse in {store.address.city}. We don’t sell pre-orders.</p>
      <h2>How ordering works</h2>
      <ol>
        <li>Choose your outfit, check the <Link to="/size-guide">size guide</Link> and add it to your cart.</li>
        <li>Enter your delivery address and pay securely through PayFast by debit/credit card, bank account or mobile wallet.</li>
        <li>We pack and dispatch your order within {store.orderProcessingTime} and send you the courier tracking number.</li>
        <li>Not right? You have {store.returnWindowDays} days after delivery to request an exchange or return. See our <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>.</li>
      </ol>
      <h2>Business information</h2>
      <table>
        <tbody>
          <tr><th>Business name</th><td>{store.legalName}</td></tr>
          {store.ntn && <tr><th>NTN</th><td>{store.ntn}</td></tr>}
          <tr><th>Address</th><td>{fullAddress}</td></tr>
          <tr><th>Phone / WhatsApp</th><td>{store.phone}</td></tr>
          <tr><th>Email</th><td><a href={`mailto:${store.email}`}>{store.email}</a></td></tr>
          <tr><th>Customer service</th><td>{store.supportHours}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
