import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { StoreConfig } from '../types';

const DEFAULTS: StoreConfig = {
  currency: 'PKR',
  shippingFlat: 25000,
  freeShippingThreshold: 500000,
  paymentsEnabled: false,
  paymentMode: 'live',
};

const ConfigContext = createContext<StoreConfig>(DEFAULTS);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState(DEFAULTS);
  useEffect(() => {
    api<StoreConfig>('/config').then(setConfig).catch(() => {});
  }, []);
  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>;
}

export const useConfig = () => useContext(ConfigContext);
