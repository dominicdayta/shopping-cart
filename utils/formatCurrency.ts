import { getCurrencyByCode } from '../constants/currencies';

export function formatCurrency(amount: number, currencyCode: string): string {
  const currency = getCurrencyByCode(currencyCode);
  const formatted = amount.toLocaleString(undefined, {
    minimumFractionDigits: currency.decimals,
    maximumFractionDigits: currency.decimals,
  });
  return `${currency.symbol}${formatted}`;
}

export function formatNumberForCurrency(
  amount: number,
  currencyCode: string
): string {
  const currency = getCurrencyByCode(currencyCode);
  if (currency.decimals === 0) {
    return String(Math.round(amount));
  }
  const str = amount.toFixed(currency.decimals);
  return str.replace(/\.?0+$/, '') || '0';
}
