import * as activeCartRepository from '../../storage/activeCartRepository';
import { buildCompletedTrip } from '../../utils/buildCompletedTrip';
import { makeCartItem, makeSettings } from '../helpers/fixtures';

describe('buildCompletedTrip', () => {
  it('snapshots cart into a completed trip', () => {
    const cart = {
      ...activeCartRepository.createEmptyCart(),
      name: 'Run',
      description: 'Weekly',
      createdAt: '2026-07-24T08:00:00.000Z',
      items: [makeCartItem({ quantity: 2, unitPrice: 120 })],
    };

    const trip = buildCompletedTrip(
      cart,
      makeSettings({ currencyCode: 'JPY' }),
      'trip-1',
      '2026-07-24T14:00:00.000Z'
    );

    expect(trip).toEqual({
      id: 'trip-1',
      name: 'Run',
      description: 'Weekly',
      createdAt: '2026-07-24T08:00:00.000Z',
      completedAt: '2026-07-24T14:00:00.000Z',
      items: cart.items,
      currencyCode: 'JPY',
      subtotal: 240,
      taxAmount: 0,
      tipAmount: 0,
      grandTotal: 240,
    });
  });
});
