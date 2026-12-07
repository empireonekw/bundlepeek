import { Link } from 'react-router-dom';
import LegalPage from '../../components/LegalPage';
import { fullAddress, store } from '../../config/store';

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions">
      <p>
        These Terms &amp; Conditions (“Terms”) govern your use of <strong>{store.domain}</strong> (the “Website”) and your purchases from{' '}
        {store.legalName} (“{store.name}”, “we”, “us”, “our”), located at {fullAddress}. By using the Website or placing an order, you agree to
        these Terms and to our <Link to="/privacy-policy">Privacy Policy</Link>,{' '}
        <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link> and <Link to="/shipping-policy">Shipping &amp; Delivery Policy</Link>.
        If you do not agree, please do not use the Website.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        You must be at least {store.minimumAge} years old and legally able to enter into a contract to place an order. If you are younger, you
        may use the Website only with the involvement and consent of a parent or guardian.
      </p>

      <h2>2. Your account</h2>
      <p>
        You can check out as a guest or create an account. You are responsible for keeping your password confidential and for all activity
        under your account. Please provide accurate and complete information and tell us immediately about any unauthorized use. We may suspend
        or close accounts that break these Terms.
      </p>

      <h2>3. Products and pricing</h2>
      <ul>
        <li>We try to describe and photograph products accurately, but colors and details may vary slightly depending on your screen.</li>
        <li>All prices are in <strong>Pakistani Rupees (PKR)</strong> and include applicable taxes unless stated otherwise. Delivery charges are shown separately at checkout before you pay.</li>
        <li>Products are subject to availability. We may change prices, limit quantities or discontinue products at any time. Changes do not affect orders already confirmed.</li>
        <li>If a product is listed at an incorrect price because of an obvious error, we may cancel the order and refund you in full.</li>
      </ul>

      <h2>4. Orders</h2>
      <p>
        When you place an order, you make an offer to buy the products in your cart. Your order is accepted when your payment is successful and
        we confirm the order. We may refuse or cancel any order, for example because of suspected fraud, a pricing error, lack of stock or an
        address we cannot deliver to. If we cancel a paid order, we refund the full amount to your original payment method.
      </p>

      <h2>5. Payments</h2>
      <ul>
        <li>
          Online payments are processed by <strong>PayFast</strong>, our third-party payment gateway. You can pay by Visa, Mastercard or
          UnionPay debit/credit card, bank account or mobile wallet, depending on the options PayFast makes available.
        </li>
        <li>
          You enter your card or account details on PayFast’s secure payment page, not on our Website. {store.name} does not receive or store
          your full card number, CVV, PIN or OTP. Your payment is also subject to PayFast’s terms and your bank’s terms.
        </li>
        <li>By paying, you confirm that you are the authorized holder of the card, account or wallet used.</li>
        <li>We may cancel orders and report transactions that we reasonably suspect to be fraudulent or unauthorized.</li>
        <li>We never ask for your card number, PIN, password or OTP by phone, SMS, WhatsApp or email. If anyone does, do not share it and report it to us.</li>
      </ul>

      <h2>6. Delivery</h2>
      <p>
        We deliver within Pakistan only. Delivery times are estimates. See our <Link to="/shipping-policy">Shipping &amp; Delivery Policy</Link>.
        Risk of loss passes to you when the order is delivered to the address you provided.
      </p>

      <h2>7. Returns, exchanges, refunds and cancellations</h2>
      <p>
        You may return or exchange eligible items within {store.returnWindowDays} days of delivery, and cancel orders before dispatch, as described
        in our <Link to="/refund-policy">Return, Exchange &amp; Refund Policy</Link>. Approved refunds are made to the original payment method through PayFast.
      </p>

      <h2>8. Acceptable use</h2>
      <p>You agree not to:</p>
      <ul>
        <li>use the Website for any unlawful or fraudulent purpose, including using stolen cards or accounts;</li>
        <li>attempt to gain unauthorized access to the Website, other users’ accounts or our systems, or interfere with the Website’s operation;</li>
        <li>use bots, scrapers or other automated tools without our written permission;</li>
        <li>upload or send malware, spam or content that is unlawful, offensive or infringes others’ rights.</li>
      </ul>
      <p>Misuse of the Website may also be an offence under the Prevention of Electronic Crimes Act, 2016.</p>

      <h2>9. Intellectual property</h2>
      <p>
        All content on the Website, including text, graphics, logos, images and software, belongs to or is licensed to {store.legalName}. You may
        not copy, reproduce or distribute it without our written permission.
      </p>

      <h2>10. Warranties</h2>
      <p>
        Products are covered only by any manufacturer’s warranty stated on the product page. Except as stated in these Terms or required by law,
        the Website and products are provided “as is” without other warranties. Nothing in these Terms limits your rights under applicable
        consumer protection laws in Pakistan.
      </p>

      <h2>11. Limitation of liability</h2>
      <p>
        To the extent permitted by law, {store.legalName} is not liable for indirect, incidental or consequential losses, or for delays caused by
        events beyond our reasonable control (such as courier delays, natural disasters, strikes or internet or banking outages). Our total
        liability for any claim relating to an order is limited to the amount you paid for that order.
      </p>

      <h2>12. Indemnity</h2>
      <p>
        You agree to compensate {store.legalName} for losses and costs (including reasonable legal fees) arising from your breach of these Terms
        or your misuse of the Website.
      </p>

      <h2>13. Governing law and disputes</h2>
      <p>
        These Terms are governed by the laws of the Islamic Republic of Pakistan. Please contact us first so we can try to resolve any complaint
        amicably, which usually takes just a few days. If a dispute cannot be resolved, it will be subject to the jurisdiction of the competent
        courts at {store.jurisdiction}, without affecting any right you have to approach a consumer court under applicable law.
      </p>

      <h2>14. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. The version in effect when you place an order applies to that order. Continued use of the
        Website after changes are posted means you accept the updated Terms.
      </p>

      <h2>15. Contact</h2>
      <p>
        {store.legalName}, {fullAddress}
        <br />
        <a href={`mailto:${store.email}`}>{store.email}</a> · {store.phone} · {store.supportHours}
      </p>
    </LegalPage>
  );
}
