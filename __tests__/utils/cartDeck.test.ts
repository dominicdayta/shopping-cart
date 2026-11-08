import { createEmptyCart } from '../../storage/activeCartRepository';
import type { ActiveCart, CartDeck } from '../../types/cart';
import {
  addCart,
  displayCartName,
  nextDefaultCartName,
  removeCart,
  renameCart,
  replaceCart,
  selectCart,
} from '../../utils/cartDeck';

function cart(id: string, name: string): ActiveCart {
  return createEmptyCart({ id, name, now: '2026-07-24T10:00:00.000Z' });
}

function deck(carts: ActiveCart[], activeCartId = carts[0].id): CartDeck {
  return { activeCartId, carts };
}

describe('cartDeck', () => {
  it('shows a default label when the stored name is blank', () => {
    expect(displayCartName('', 0)).toBe('Cart 1');
    expect(displayCartName('  Alex  ', 1)).toBe('Alex');
  });

  it('picks the next default name without repeating Cart N', () => {
    expect(nextDefaultCartName([])).toBe('Cart 1');
    expect(nextDefaultCartName([{ name: 'Cart 1' }, { name: 'Alex' }])).toBe('Cart 2');
    expect(nextDefaultCartName([{ name: 'Cart 1' }, { name: 'Cart 4' }])).toBe('Cart 5');
  });

  it('adds a cart and focuses it', () => {
    const first = cart('a', 'Cart 1');
    const second = cart('b', 'Alex');
    const next = addCart(deck([first]), second);
    expect(next.carts.map((item) => item.id)).toEqual(['a', 'b']);
    expect(next.activeCartId).toBe('b');
  });

  it('selects an existing cart and ignores unknown ids', () => {
    const next = selectCart(deck([cart('a', 'Cart 1'), cart('b', 'Cart 2')]), 'b');
    expect(next.activeCartId).toBe('b');
    expect(selectCart(next, 'missing')).toBe(next);
  });

  it('removes a cart and focuses the neighbor', () => {
    const base = deck([cart('a', 'Cart 1'), cart('b', 'Cart 2'), cart('c', 'Cart 3')], 'b');
    const next = removeCart(base, 'b', cart('d', 'Cart 4'));
    expect(next.carts.map((item) => item.id)).toEqual(['a', 'c']);
    expect(next.activeCartId).toBe('c');
  });

  it('replaces the last cart with a blank one', () => {
    const replacement = cart('fresh', 'Cart 1');
    const next = removeCart(deck([cart('a', 'Alex')]), 'a', replacement);
    expect(next).toEqual({ activeCartId: 'fresh', carts: [replacement] });
  });

  it('keeps the current cart focused when another cart is removed', () => {
    const base = deck([cart('a', 'Cart 1'), cart('b', 'Cart 2')], 'b');
    const next = removeCart(base, 'a', cart('fresh', 'Cart 3'));
    expect(next.activeCartId).toBe('b');
    expect(next.carts.map((item) => item.id)).toEqual(['b']);
  });

  it('replaces one cart and focuses the replacement', () => {
    const replacement = cart('fresh', 'Cart 3');
    const next = replaceCart(
      deck([cart('a', 'Cart 1'), cart('b', 'Cart 2')], 'a'),
      'a',
      replacement
    );
    expect(next.carts.map((item) => item.id)).toEqual(['fresh', 'b']);
    expect(next.activeCartId).toBe('fresh');
  });

  it('stores the default label when a rename is blank', () => {
    const next = renameCart(deck([cart('a', 'Alex'), cart('b', 'Cart 2')]), 'a', '  ', '2026-07-24T12:00:00.000Z');
    expect(next.carts[0].name).toBe('Cart 1');
    expect(next.carts[0].updatedAt).toBe('2026-07-24T12:00:00.000Z');
    expect(next.carts[1].name).toBe('Cart 2');
  });

  it('renames a cart in place', () => {
    const next = renameCart(deck([cart('a', 'Cart 1')]), 'a', ' Alex ', '2026-07-24T12:00:00.000Z');
    expect(next.carts[0].name).toBe('Alex');
  });
});
