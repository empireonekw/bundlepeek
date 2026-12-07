import { useState } from 'react';
import AdminMessages from './AdminMessages';
import AdminOrders from './AdminOrders';
import AdminOverview from './AdminOverview';
import AdminProducts from './AdminProducts';

const TABS = { overview: 'Overview', products: 'Products', orders: 'Orders', messages: 'Messages' } as const;
type Tab = keyof typeof TABS;

export default function Admin() {
  const [tab, setTab] = useState<Tab>('overview');
  return (
    <div className="container section">
      <h1>Admin</h1>
      <div className="tabs" role="tablist">
        {(Object.keys(TABS) as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {TABS[t]}
          </button>
        ))}
      </div>
      {tab === 'overview' && <AdminOverview />}
      {tab === 'products' && <AdminProducts />}
      {tab === 'orders' && <AdminOrders />}
      {tab === 'messages' && <AdminMessages />}
    </div>
  );
}
