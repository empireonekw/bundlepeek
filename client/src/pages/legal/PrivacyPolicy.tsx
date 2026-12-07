import { Link } from 'react-router-dom';
import LegalPage from '../../components/LegalPage';
import { fullAddress, store } from '../../config/store';

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This Privacy Policy explains how {store.legalName} (“{store.name}”, “we”, “us”, “our”) collects, uses, shares and protects your personal
        information when you visit <strong>{store.domain}</strong> (the “Website”), create an account or buy from us. We handle your information
        in line with the applicable laws of Pakistan, including the Prevention of Electronic Crimes Act, 2016 and the Electronic Transactions
        Ordinance, 2002.
      </p>

      <h2>Summary</h2>
      <ul>
        <li>We collect only what we need to process and deliver your orders, run your account and support you.</li>
        <li>
          Payments are handled by <strong>PayFast</strong>. <strong>We never see or store your full card number, CVV, PIN or OTP.</strong>
        </li>
        <li>We <strong>do not sell or rent</strong> your personal information to anyone.</li>
        <li>We use only essential cookies. No advertising or tracking cookies.</li>
        <li>You can download or delete your data at any time from <Link to="/account">your account</Link> or by emailing us.</li>
      </ul>

      <h2>1. Information we collect</h2>
      <h3>Information you give us</h3>
      <ul>
        <li><strong>Account information:</strong> name, email address and password (stored only as a one-way encrypted hash).</li>
        <li><strong>Order and delivery information:</strong> name, email, mobile number, delivery address, city, province and the products you buy.</li>
        <li>
          <strong>Payment information:</strong> you enter your card, bank account or wallet details directly on PayFast’s secure payment page.
          PayFast tells us only the result of the payment (for example approved or declined, the transaction reference and the amount).
        </li>
        <li><strong>Communications:</strong> messages you send through our contact form, email, phone or WhatsApp, including photos sent for returns.</li>
      </ul>
      <h3>Information collected automatically</h3>
      <ul>
        <li><strong>Technical data:</strong> IP address, browser type and server logs, kept briefly for security and fraud prevention.</li>
        <li><strong>Essential cookies and local storage:</strong> a sign-in cookie and your shopping cart. See our <Link to="/cookie-policy">Cookie Policy</Link>.</li>
      </ul>
      <p>We do not collect your CNIC number, biometric data or other sensitive information.</p>

      <h2>2. How we use your information</h2>
      <ul>
        <li>to process, confirm, deliver and track your orders, and to send order updates by SMS, WhatsApp or email;</li>
        <li>to process payments, refunds and exchanges through PayFast;</li>
        <li>to create and manage your account;</li>
        <li>to respond to your questions, complaints and return requests;</li>
        <li>to prevent fraud, keep the Website secure and enforce our Terms;</li>
        <li>to keep business, tax and accounting records as required by law;</li>
        <li>to send promotional messages <strong>only if you have agreed</strong>. You can unsubscribe at any time.</li>
      </ul>

      <h2>3. Who we share your information with</h2>
      <p>We share your information only as needed to run our store, with:</p>
      <ul>
        <li>
          <strong>PayFast (our payment gateway)</strong> and the banks, card networks and wallet providers involved in your payment, to process
          payments and refunds, verify transactions and prevent fraud. They handle your payment data under their own security standards and privacy policies.
        </li>
        <li><strong>Courier and logistics partners</strong>: your name, mobile number and address, to deliver your order.</li>
        <li><strong>Hosting, database and email/SMS providers</strong>, who store data and send messages for us.</li>
        <li>
          <strong>Government and law enforcement authorities</strong>, when required by law or a lawful request, or to protect our rights, our
          customers or the public (for example to investigate fraud).
        </li>
      </ul>
      <p>We do not sell, rent or trade your personal information.</p>

      <h2>4. How long we keep your information</h2>
      <ul>
        <li><strong>Account data:</strong> until you delete your account.</li>
        <li>
          <strong>Order and transaction records:</strong> for as long as tax and accounting laws require (generally up to 6 years). If you delete
          your account, these records are kept but unlinked from your profile.
        </li>
        <li><strong>Support messages:</strong> up to 2 years after your issue is resolved.</li>
        <li><strong>Security logs:</strong> no longer than 90 days.</li>
      </ul>

      <h2>5. Your rights and choices</h2>
      <p>You can:</p>
      <ul>
        <li><strong>access</strong> your personal information and get a copy of it;</li>
        <li><strong>correct</strong> inaccurate information;</li>
        <li><strong>delete</strong> your account and personal information, subject to records we must keep by law;</li>
        <li><strong>withdraw consent</strong> to marketing messages at any time.</li>
      </ul>
      <p>
        Signed-in customers can download their data and delete their account instantly on the <Link to="/account">My Account</Link> page. You can
        also email <a href={`mailto:${store.privacyEmail}`}>{store.privacyEmail}</a>. We respond within 30 days and may need to verify your
        identity first. If you live outside Pakistan, you may have additional rights under your local law. Contact us to exercise them.
      </p>

      <h2>6. Security</h2>
      <p>
        We protect your information with HTTPS encryption, hashed passwords, secure HTTP-only session cookies, access controls and rate-limiting.
        Card payments are completed on PayFast’s secure page, so your card details never touch our servers. No system is 100% secure, but if a
        data breach affects your information, we will notify you and the relevant authorities as required by law.
      </p>
      <p>
        <strong>Stay safe:</strong> {store.name} will never ask for your card number, PIN, password or OTP by phone, SMS, WhatsApp or email.
      </p>

      <h2>7. Children</h2>
      <p>
        Our Website is not intended for children under {store.minimumAge}, and we do not knowingly collect their personal information. If you
        believe a child has given us personal information, contact us and we will delete it.
      </p>

      <h2>8. Third-party links</h2>
      <p>When you pay, you are taken to PayFast’s website. Their handling of your information is governed by their own privacy policy, not this one.</p>

      <h2>9. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. We will post the new version on this page with a new “Last updated” date and, for
        significant changes, notify account holders by email.
      </p>

      <h2>10. Contact us</h2>
      <p>
        {store.legalName}
        <br />
        {fullAddress}
        <br />
        Privacy: <a href={`mailto:${store.privacyEmail}`}>{store.privacyEmail}</a>
        <br />
        Support: <a href={`mailto:${store.email}`}>{store.email}</a> · {store.phone}
      </p>
    </LegalPage>
  );
}
