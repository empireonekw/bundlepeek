import { Link } from 'react-router-dom';
import LegalPage from '../../components/LegalPage';
import { store } from '../../config/store';
import { useConfig } from '../../context/ConfigContext';
import { money } from '../../utils/format';

export default function ShippingPolicy() {
  const config = useConfig();
  return (
    <LegalPage title="Shipping & Delivery Policy">
      <h2>1. Where we deliver</h2>
      <p>We deliver to all cities and most towns <strong>within Pakistan</strong> through trusted courier partners. We do not currently ship internationally.</p>

      <h2>2. Processing time</h2>
      <p>
        Orders are confirmed once your payment through PayFast is successful, and are dispatched within <strong>{store.orderProcessingTime}</strong>{' '}
        (excluding Sundays and public holidays). During sales, Eid or other busy periods, dispatch may take a little longer. We will let you know if there is a delay.
      </p>

      <h2>3. Delivery times and charges</h2>
      <table>
        <thead><tr><th>Destination</th><th>Estimated delivery (after dispatch)</th></tr></thead>
        <tbody>
          <tr><td>Major cities</td><td>{store.deliveryTimes.major}</td></tr>
          <tr><td>Other cities and towns</td><td>{store.deliveryTimes.other}</td></tr>
        </tbody>
      </table>
      <p>
        Delivery charge: <strong>{money(config.shippingFlat, config.currency)}</strong> per order, and <strong>free</strong> on orders over{' '}
        {money(config.freeShippingThreshold, config.currency)}. The exact charge is always shown at checkout before you pay. Delivery times are
        estimates and may be affected by weather, strikes, security situations or other events outside our control.
      </p>

      <h2>4. Order tracking</h2>
      <p>
        When your order is dispatched, we send you the courier name and tracking number by SMS/WhatsApp or email. Signed-in customers can also
        see order status and tracking on the <Link to="/account">My Account</Link> page.
      </p>

      <h2>5. Receiving your order</h2>
      <ul>
        <li>Please provide a complete address and a mobile number that is reachable. The courier may call before delivery.</li>
        <li>If the courier cannot reach you after multiple attempts, the parcel may be returned to us. Re-delivery charges may then apply.</li>
        <li>Please check the outer packaging on delivery. If it is visibly damaged or tampered with, note it with the rider and contact us within {store.damageReportHours} hours.</li>
      </ul>

      <h2>6. Incorrect addresses</h2>
      <p>
        Please double-check your address at checkout. If you notice a mistake, contact us immediately and we will update it if the order has
        not been dispatched yet.
      </p>

      <h2>7. Lost or delayed parcels</h2>
      <p>
        If your tracking shows no movement for 5 working days, or your order has not arrived 7 working days after the estimated delivery date,
        contact us at <a href={`mailto:${store.email}`}>{store.email}</a>. We will investigate with the courier and send a replacement or issue a
        full refund if the parcel is confirmed lost. See our <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>.
      </p>
    </LegalPage>
  );
}
