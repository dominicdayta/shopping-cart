import type { CurrencyCode } from '../constants/currencies';

export type TipAppliesTo = 'subtotal' | 'afterTax';

export type FabPosition = {
  x: number;
  y: number;
};

export type AppSettings = {
  currencyCode: CurrencyCode;
  taxEnabled: boolean;
  taxRate: number;
  tipEnabled: boolean;
  tipRate: number;
  tipAppliesTo: TipAppliesTo;
  fabPosition: FabPosition | null;
};
