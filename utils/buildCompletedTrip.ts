import type { ActiveCart } from '../types/cart';
import type { CompletedTrip } from '../types/receipt';
import type { AppSettings } from '../types/settings';
import { calculateCartSummary } from './cartCalculations';
import { nowIso } from './timestamps';

export function buildCompletedTrip(
  cart: ActiveCart,
  settings: AppSettings,
  tripId: string,
  completedAt: string = nowIso()
): CompletedTrip {
  const summary = calculateCartSummary(cart.items, settings);
  return {
    id: tripId,
    name: cart.name,
    description: cart.description,
    createdAt: cart.createdAt,
    completedAt,
    items: cart.items.map((item) => ({ ...item })),
    currencyCode: settings.currencyCode,
    subtotal: summary.subtotal,
    taxAmount: summary.tax,
    tipAmount: summary.tip,
    grandTotal: summary.grandTotal,
  };
}
