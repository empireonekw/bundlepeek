import { store } from '../config/store';

/** Money is stored in the smallest unit (paisa). Whole-rupee amounts are shown without decimals. */
export function money(minor: number, currency = store.currency): string {
  const whole = minor % 100 === 0;
  return new Intl.NumberFormat(store.locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(minor / 100);
}

export function date(iso: string): string {
  return new Date(iso).toLocaleDateString(store.locale, { year: 'numeric', month: 'short', day: 'numeric' });
}

export const shortId = (id: string) => id.slice(-8).toUpperCase();
