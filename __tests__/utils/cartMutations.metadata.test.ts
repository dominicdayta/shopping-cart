import {
  applyTripDescription,
  applyTripName,
} from '../../utils/cartMutations';
import * as activeCartRepository from '../../storage/activeCartRepository';

describe('cartMutations metadata', () => {
  const now = '2026-07-24T10:00:00.000Z';

  it('updates trip name', () => {
    const cart = applyTripName(activeCartRepository.createEmptyCart(), 'Groceries', now);
    expect(cart.name).toBe('Groceries');
    expect(cart.updatedAt).toBe(now);
  });

  it('updates trip description', () => {
    const cart = applyTripDescription(
      activeCartRepository.createEmptyCart(),
      'Costco',
      now
    );
    expect(cart.description).toBe('Costco');
    expect(cart.updatedAt).toBe(now);
  });
});
