/** Accepted payment methods, shown in the footer, product page and checkout (payment gateways expect these to be visible). */
export default function PaymentBadges({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`pay-badges ${compact ? 'compact' : ''}`} aria-label="Accepted payment methods">
      <span className="pay-badge visa" title="Visa">VISA</span>
      <span className="pay-badge mc" title="Mastercard" aria-label="Mastercard">
        <svg viewBox="0 0 38 24" width="34" height="22" aria-hidden="true">
          <circle cx="14" cy="12" r="8" fill="#eb001b" />
          <circle cx="24" cy="12" r="8" fill="#f79e1b" fillOpacity=".9" />
        </svg>
      </span>
      <span className="pay-badge unionpay" title="UnionPay">UnionPay</span>
      <span className="pay-badge plain" title="Bank account">🏦 Bank</span>
      <span className="pay-badge plain" title="Mobile wallets">📱 Wallets</span>
      <span className="pay-badge payfast" title="Payments processed by PayFast">🔒 PayFast</span>
    </div>
  );
}
