import type { ActiveCart, CartItem } from '../types/cart';
import { nowIso } from './timestamps';

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

function findMergeTarget(
  items: CartItem[],
  name: string,
  unitPrice: number
): CartItem | undefined {
  const normalized = normalizeName(name);
  return items.find(
    (item) =>
      normalizeName(item.name) === normalized && item.unitPrice === unitPrice
  );
}

function bumpCart(cart: ActiveCart, at: string = nowIso()): ActiveCart {
  return { ...cart, updatedAt: at };
}

export function applyAddItem(
  cart: ActiveCart,
  name: string,
  quantity: number,
  unitPrice: number,
  options: { now?: string; newItemId: string }
): ActiveCart {
  const trimmed = name.trim();
  if (!trimmed || quantity <= 0 || unitPrice < 0) {
    return cart;
  }

  const now = options.now ?? nowIso();
  const existing = findMergeTarget(cart.items, trimmed, unitPrice);

  let items: CartItem[];
  if (existing) {
    items = cart.items.map((item) =>
      item.id === existing.id
        ? {
            ...item,
            quantity: item.quantity + quantity,
            lastModifiedAt: now,
          }
        : item
    );
  } else {
    items = [
      ...cart.items,
      {
        id: options.newItemId,
        name: trimmed,
        quantity,
        unitPrice,
        addedAt: now,
        lastModifiedAt: now,
      },
    ];
  }

  return bumpCart({ ...cart, items }, now);
}

export function applyIncrementItem(
  cart: ActiveCart,
  id: string,
  at: string = nowIso()
): ActiveCart {
  return bumpCart(
    {
      ...cart,
      items: cart.items.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1,
              lastModifiedAt: at,
            }
          : item
      ),
    },
    at
  );
}

export function applyDecrementItem(
  cart: ActiveCart,
  id: string,
  at: string = nowIso()
): ActiveCart {
  const target = cart.items.find((item) => item.id === id);
  if (!target) {
    return cart;
  }
  if (target.quantity <= 1) {
    return bumpCart(
      {
        ...cart,
        items: cart.items.filter((item) => item.id !== id),
      },
      at
    );
  }
  return bumpCart(
    {
      ...cart,
      items: cart.items.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity - 1,
              lastModifiedAt: at,
            }
          : item
      ),
    },
    at
  );
}

export function applyRemoveItem(
  cart: ActiveCart,
  id: string,
  at: string = nowIso()
): ActiveCart {
  return bumpCart(
    {
      ...cart,
      items: cart.items.filter((item) => item.id !== id),
    },
    at
  );
}

export function applyUpdateItem(
  cart: ActiveCart,
  id: string,
  name: string,
  quantity: number,
  unitPrice: number,
  at: string = nowIso()
): ActiveCart {
  const trimmed = name.trim();
  if (!trimmed || quantity <= 0 || unitPrice < 0) {
    return cart;
  }

  const target = cart.items.find((item) => item.id === id);
  if (!target) {
    return cart;
  }

  const mergeTarget = findMergeTarget(cart.items, trimmed, unitPrice);
  if (mergeTarget && mergeTarget.id !== id) {
    const items = cart.items
      .filter((item) => item.id !== id)
      .map((item) =>
        item.id === mergeTarget.id
          ? {
              ...item,
              quantity: item.quantity + quantity,
              lastModifiedAt: at,
            }
          : item
      );
    return bumpCart({ ...cart, items }, at);
  }

  const items = cart.items.map((item) =>
    item.id === id
      ? {
          ...item,
          name: trimmed,
          quantity,
          unitPrice,
          lastModifiedAt: at,
        }
      : item
  );

  return bumpCart({ ...cart, items }, at);
}

export function applyTripName(
  cart: ActiveCart,
  name: string,
  at: string = nowIso()
): ActiveCart {
  return bumpCart({ ...cart, name }, at);
}

export function applyTripDescription(
  cart: ActiveCart,
  description: string,
  at: string = nowIso()
): ActiveCart {
  return bumpCart({ ...cart, description }, at);
}
