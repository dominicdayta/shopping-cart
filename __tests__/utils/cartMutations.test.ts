import * as activeCartRepository from '../../storage/activeCartRepository';
import { applyAddItem, applyDecrementItem, applyIncrementItem, applyRemoveItem, applyUpdateItem } from '../../utils/cartMutations';
import { makeCartItem } from '../helpers/fixtures';

function emptyCart() {
  return activeCartRepository.createEmptyCart();
}

describe('cartMutations', () => {
  const now = '2026-07-24T10:00:00.000Z';

  it('adds a new item', () => {
    const cart = applyAddItem(emptyCart(), 'Milk', 2, 120, {
      now,
      newItemId: 'id-1',
    });
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({
      id: 'id-1',
      name: 'Milk',
      quantity: 2,
      unitPrice: 120,
      addedAt: now,
      lastModifiedAt: now,
    });
    expect(cart.updatedAt).toBe(now);
  });

  it('merges items with same name and unit price', () => {
    let cart = applyAddItem(emptyCart(), 'Milk', 1, 120, {
      now,
      newItemId: 'id-1',
    });
    cart = applyAddItem(cart, ' milk ', 2, 120, {
      now: '2026-07-24T10:05:00.000Z',
      newItemId: 'id-2',
    });
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0].quantity).toBe(3);
    expect(cart.items[0].addedAt).toBe(now);
    expect(cart.items[0].lastModifiedAt).toBe('2026-07-24T10:05:00.000Z');
  });

  it('does not merge items with different prices', () => {
    let cart = applyAddItem(emptyCart(), 'Milk', 1, 120, {
      now,
      newItemId: 'id-1',
    });
    cart = applyAddItem(cart, 'Milk', 1, 150, {
      now,
      newItemId: 'id-2',
    });
    expect(cart.items).toHaveLength(2);
  });

  it('ignores invalid add input', () => {
    const cart = applyAddItem(emptyCart(), '  ', 1, 10, {
      now,
      newItemId: 'id-1',
    });
    expect(cart.items).toHaveLength(0);
  });

  it('increments item quantity', () => {
    const base = {
      ...emptyCart(),
      items: [makeCartItem({ id: 'id-1', quantity: 1 })],
    };
    const cart = applyIncrementItem(base, 'id-1', now);
    expect(cart.items[0].quantity).toBe(2);
    expect(cart.items[0].lastModifiedAt).toBe(now);
  });

  it('decrements item quantity and removes at zero', () => {
    const base = {
      ...emptyCart(),
      items: [makeCartItem({ id: 'id-1', quantity: 2 })],
    };
    const decremented = applyDecrementItem(base, 'id-1', now);
    expect(decremented.items[0].quantity).toBe(1);

    const removed = applyDecrementItem(decremented, 'id-1', now);
    expect(removed.items).toHaveLength(0);
  });

  it('removes item by id', () => {
    const base = {
      ...emptyCart(),
      items: [makeCartItem({ id: 'id-1' })],
    };
    const cart = applyRemoveItem(base, 'id-1', now);
    expect(cart.items).toHaveLength(0);
  });

  it('updates item fields in place', () => {
    const base = {
      ...emptyCart(),
      items: [makeCartItem({ id: 'id-1', name: 'Milk', quantity: 2, unitPrice: 120 })],
    };
    const cart = applyUpdateItem(base, 'id-1', 'Oat Milk', 3, 150, now);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({
      id: 'id-1',
      name: 'Oat Milk',
      quantity: 3,
      unitPrice: 150,
      lastModifiedAt: now,
    });
  });

  it('merges updated item into matching row', () => {
    const base = {
      ...emptyCart(),
      items: [
        makeCartItem({ id: 'id-1', name: 'Milk', quantity: 1, unitPrice: 120 }),
        makeCartItem({ id: 'id-2', name: 'Bread', quantity: 2, unitPrice: 80 }),
      ],
    };
    const cart = applyUpdateItem(base, 'id-2', 'Milk', 2, 120, now);
    expect(cart.items).toHaveLength(1);
    expect(cart.items[0]).toMatchObject({
      id: 'id-1',
      name: 'Milk',
      quantity: 3,
      unitPrice: 120,
    });
  });
});
