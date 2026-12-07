import { useEffect, useState } from 'react';
import { api } from '../../api';
import Spinner from '../../components/Spinner';
import { hasPlaceholders } from '../../config/store';
import { useConfig } from '../../context/ConfigContext';
import { money } from '../../utils/format';

export default function AdminOverview() {
  const config = useConfig();
  const [stats, setStats] = useState<{ revenue: number; orders: number; toShip: number } | null>(null);
  useEffect(() => {
    api<{ revenue: number; orders: number; toShip: number }>('/orders/stats').then(setStats).catch(() => {});
  }, []);
  if (!stats) return <Spinner />;
  return (
    <>
      <div className="stats">
        <div className="card stat"><span className="muted">Revenue</span><strong>{money(stats.revenue, config.currency)}</strong></div>
        <div className="card stat"><span className="muted">Paid orders</span><strong>{stats.orders}</strong></div>
        <div className="card stat"><span className="muted">Awaiting shipment</span><strong>{stats.toShip}</strong></div>
      </div>
      {hasPlaceholders && (
        <p className="alert alert-error">
          ⚠️ <strong>Your business address or phone is still a placeholder.</strong> Payment gateways reject sites with fake contact details.
          Update <code>client/src/config/store.ts</code> before applying to PayFast.
        </p>
      )}
      {!config.paymentsEnabled && (
        <p className="alert">💳 PayFast is not connected. Add <code>PAYFAST_MERCHANT_ID</code> and <code>PAYFAST_SECURED_KEY</code> to <code>server/.env</code> to accept payments.</p>
      )}
      {config.paymentMode === 'mock' && (
        <p className="alert">🧪 PayFast is in <strong>mock</strong> mode: checkout uses a fake local gateway and no real money moves. Set <code>PAYFAST_MODE=sandbox</code> or <code>live</code> in <code>server/.env</code>.</p>
      )}
    </>
  );
}
