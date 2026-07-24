import type { CartItem } from '../types/cart';
import type { AppSettings } from '../types/settings';

export type CartSummary = {
  subtotal: number;
  tax: number;
  tip: number;
  grandTotal: number;
  itemCount: number;
};

export function calculateLineTotal(item: CartItem): number {
  return item.quantity * item.unitPrice;
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + calculateLineTotal(item), 0);
}

export function calculateItemCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateTax(subtotal: number, settings: AppSettings): number {
  if (!settings.taxEnabled) {
    return 0;
  }
  return subtotal * settings.taxRate;
}

export function calculateTip(
  subtotal: number,
  tax: number,
  settings: AppSettings
): number {
  if (!settings.tipEnabled) {
    return 0;
  }
  const base =
    settings.tipAppliesTo === 'afterTax' ? subtotal + tax : subtotal;
  return base * settings.tipRate;
}

export function calculateGrandTotal(
  subtotal: number,
  tax: number,
  tip: number
): number {
  return subtotal + tax + tip;
}

export function calculateCartSummary(
  items: CartItem[],
  settings: AppSettings
): CartSummary {
  const subtotal = calculateSubtotal(items);
  const tax = calculateTax(subtotal, settings);
  const tip = calculateTip(subtotal, tax, settings);
  const grandTotal = calculateGrandTotal(subtotal, tax, tip);
  const itemCount = calculateItemCount(items);

  return { subtotal, tax, tip, grandTotal, itemCount };
}
