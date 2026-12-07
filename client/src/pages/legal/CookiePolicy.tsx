import LegalPage from '../../components/LegalPage';
import { store } from '../../config/store';

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy">
      <p>
        This policy explains how {store.name} uses cookies and similar technologies (such as your browser’s local storage). We keep this
        simple: <strong>we only use what is strictly necessary for the store to work.</strong> We do not use advertising, analytics or
        cross-site tracking cookies.
      </p>

      <h2>What we use</h2>
      <table>
        <thead><tr><th>Name</th><th>Type</th><th>Purpose</th><th>Duration</th></tr></thead>
        <tbody>
          <tr><td><code>token</code></td><td>Essential cookie (HTTP-only)</td><td>Keeps you signed in to your account securely</td><td>7 days, or until you sign out</td></tr>
          <tr><td><code>cart:v1</code></td><td>Local storage</td><td>Remembers the items in your shopping cart</td><td>Until you clear it or check out</td></tr>
          <tr><td><code>cookie-notice:v1</code></td><td>Local storage</td><td>Remembers that you dismissed the cookie notice</td><td>Until you clear it</td></tr>
        </tbody>
      </table>

      <h2>Third-party cookies</h2>
      <p>
        When you pay, you are taken to a secure payment page hosted by <strong>PayFast</strong>, our payment gateway. PayFast and your bank
        may set their own cookies there to process your payment and prevent fraud. Those cookies are governed by PayFast’s own policies.
      </p>

      <h2>Your choices</h2>
      <p>
        Because these cookies are strictly necessary for the store to work, they are always on. You can block or delete cookies in
        your browser settings, but signing in and the shopping cart may stop working.
      </p>
      <p>If we ever add optional cookies (such as analytics), we will ask for your consent first and update this page.</p>

      <h2>Contact</h2>
      <p>Questions? Email <a href={`mailto:${store.privacyEmail}`}>{store.privacyEmail}</a>.</p>
    </LegalPage>
  );
}
