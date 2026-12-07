import { useState } from 'react';
import { Link } from 'react-router-dom';

const KEY = 'cookie-notice:v1';

/**
 * This store only uses strictly necessary storage (sign-in cookie, cart, this notice),
 * which does not require opt-in consent under GDPR/ePrivacy — so this is an informational notice.
 * If you add analytics or marketing pixels later, replace this with an opt-in consent banner
 * and only load those scripts after the visitor accepts.
 */
export default function CookieNotice() {
  const [visible, setVisible] = useState(() => {
    try {
      return !localStorage.getItem(KEY);
    } catch {
      return false;
    }
  });
  if (!visible) return null;
  return (
    <div className="cookie-notice" role="region" aria-label="Cookie notice">
      <p>
        We only use essential cookies to keep you signed in and remember your cart. No tracking or advertising cookies.{' '}
        <Link to="/cookie-policy">Learn more</Link>
      </p>
      <button
        className="btn btn-sm"
        onClick={() => {
          localStorage.setItem(KEY, new Date().toISOString());
          setVisible(false);
        }}
      >
        Got it
      </button>
    </div>
  );
}
