import type { CurrencyCode } from '../constants/currencies';

export type TipAppliesTo = 'subtotal' | 'afterTax';

export type AppSettings = {
  currencyCode: CurrencyCode;
  taxEnabled: boolean;
  taxRate: number;
  tipEnabled: boolean;
  tipRate: number;
  tipAppliesTo: TipAppliesTo;
};
