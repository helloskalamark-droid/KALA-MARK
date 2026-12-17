import { Currency } from '../types/kalamark';

export function formatAmount(amount: number, currency: Currency): string {
  if (currency === 'INR') {
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  }
  return `$${amount}`;
}
