import type { ActiveCart, CartDeck } from '../types/cart';
import { applyTripName } from './cartMutations';

export function displayCartName(name: string, index: number): string {
  const trimmed = name.trim();
  return trimmed || `Cart ${index + 1}`;
}

export function resolveCartName(name: string, index: number): string {
  return displayCartName(name, index);
}

export function nextDefaultCartName(carts: Array<{ name: string }>): string {
  let max = 0;
  for (const cart of carts) {
    const match = /^Cart (\d+)$/.exec(cart.name.trim());
    if (match) {
      max = Math.max(max, Number(match[1]));
    }
  }
  return `Cart ${max + 1}`;
}

export function createDeck(cart: ActiveCart): CartDeck {
  return { activeCartId: cart.id, carts: [cart] };
}

export function getActiveCart(deck: CartDeck): ActiveCart {
  return (
    deck.carts.find((cart) => cart.id === deck.activeCartId) ?? deck.carts[0]
  );
}

export function mapActiveCart(
  deck: CartDeck,
  update: (cart: ActiveCart) => ActiveCart
): CartDeck {
  const activeId = getActiveCart(deck).id;
  return {
    ...deck,
    activeCartId: activeId,
    carts: deck.carts.map((cart) => (cart.id === activeId ? update(cart) : cart)),
  };
}

export function addCart(deck: CartDeck, cart: ActiveCart): CartDeck {
  return {
    activeCartId: cart.id,
    carts: [...deck.carts, cart],
  };
}

export function selectCart(deck: CartDeck, id: string): CartDeck {
  if (!deck.carts.some((cart) => cart.id === id)) {
    return deck;
  }
  return { ...deck, activeCartId: id };
}

export function removeCart(
  deck: CartDeck,
  id: string,
  replacement: ActiveCart
): CartDeck {
  const index = deck.carts.findIndex((cart) => cart.id === id);
  if (index < 0) {
    return deck;
  }

  const remaining = deck.carts.filter((cart) => cart.id !== id);
  if (remaining.length === 0) {
    return { activeCartId: replacement.id, carts: [replacement] };
  }

  const nextActiveId =
    deck.activeCartId === id
      ? remaining[Math.min(index, remaining.length - 1)].id
      : deck.activeCartId;

  return { activeCartId: nextActiveId, carts: remaining };
}

export function replaceCart(
  deck: CartDeck,
  id: string,
  replacement: ActiveCart
): CartDeck {
  const index = deck.carts.findIndex((cart) => cart.id === id);
  if (index < 0) {
    return deck;
  }
  const carts = deck.carts.slice();
  carts[index] = replacement;
  return { activeCartId: replacement.id, carts };
}

export function renameCart(
  deck: CartDeck,
  id: string,
  name: string,
  at?: string
): CartDeck {
  const index = deck.carts.findIndex((cart) => cart.id === id);
  if (index < 0) {
    return deck;
  }
  const resolved = resolveCartName(name, index);
  return {
    ...deck,
    carts: deck.carts.map((cart, cartIndex) =>
      cartIndex === index ? applyTripName(cart, resolved, at) : cart
    ),
  };
}
