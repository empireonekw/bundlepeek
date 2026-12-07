import type { ReactNode } from 'react';
import { store } from '../config/store';

export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="container narrow legal">
      <h1>{title}</h1>
      <p className="muted">Last updated: {store.policiesLastUpdated}</p>
      {children}
    </div>
  );
}
