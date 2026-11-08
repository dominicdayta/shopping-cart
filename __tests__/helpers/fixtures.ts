import type { CartItem } from '../../types/cart';
import type { AppSettings } from '../../types/settings';
import type { CompletedTrip } from '../../types/receipt';

export function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    id: 'item-1',
    name: 'Milk',
    quantity: 2,
    unitPrice: 120,
    addedAt: '2026-07-24T08:15:00.000Z',
    lastModifiedAt: '2026-07-24T08:15:00.000Z',
    ...overrides,
  };
}

export function makeSettings(overrides: Partial<AppSettings> = {}): AppSettings {
  return {
    currencyCode: 'USD',
    taxEnabled: false,
    taxRate: 0.1,
    tipEnabled: false,
    tipRate: 0.15,
    tipAppliesTo: 'subtotal',
    fabPosition: null,
    ...overrides,
  };
}

export function makeCompletedTrip(
  overrides: Partial<CompletedTrip> = {}
): CompletedTrip {
  return {
    id: 'trip-abc-123',
    name: 'Weekly groceries',
    description: 'Costco run',
    createdAt: '2026-07-24T08:00:00.000Z',
    completedAt: '2026-07-24T14:30:22.000Z',
    currencyCode: 'JPY',
    subtotal: 590,
    taxAmount: 0,
    tipAmount: 0,
    grandTotal: 590,
    items: [
      makeCartItem({ name: 'Eggs', quantity: 1, unitPrice: 350 }),
      makeCartItem({ name: 'Milk', quantity: 2, unitPrice: 120 }),
    ],
    ...overrides,
  };
}
