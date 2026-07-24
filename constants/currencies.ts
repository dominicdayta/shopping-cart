export const CURRENCIES = [
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen', decimals: 0 },
  { code: 'PHP', symbol: '₱', label: 'Philippine Peso', decimals: 2 },
  { code: 'USD', symbol: '$', label: 'US Dollar', decimals: 2 },
  { code: 'EUR', symbol: '€', label: 'Euro', decimals: 2 },
  { code: 'GBP', symbol: '£', label: 'British Pound', decimals: 2 },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]['code'];

export function getCurrencyByCode(code: string) {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[2];
}
