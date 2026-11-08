import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { File } from 'expo-file-system';
import type { ActiveCart, CartDeck } from '../types/cart';
import { createDeck, nextDefaultCartName } from '../utils/cartDeck';
import { createEmptyCart } from './activeCartRepository';
import { STORAGE_KEYS } from './keys';
import { CART_INDEX_FILENAME, ensureCartsDirectory } from './paths';

type CartIndexFile = {
  version: 1;
  activeCartId: string;
  order: string[];
};

function cartFilename(id: string): string {
  return `${id}.json`;
}

function writeJson(file: File, value: unknown): void {
  if (!file.exists) {
    file.create({ overwrite: true });
  }
  file.write(JSON.stringify(value));
}

function normalizeCart(raw: Partial<ActiveCart>, fallbackId: string, fallbackName: string): ActiveCart {
  const base = createEmptyCart({
    id: raw.id || fallbackId,
    name: raw.name?.trim() || fallbackName,
    now: raw.createdAt,
  });
  return {
    ...base,
    ...raw,
    id: raw.id || fallbackId,
    name: raw.name?.trim() || fallbackName,
    description: raw.description ?? '',
    items: Array.isArray(raw.items) ? raw.items : [],
    createdAt: raw.createdAt || base.createdAt,
    updatedAt: raw.updatedAt || base.updatedAt,
  };
}

async function readCartFile(id: string): Promise<ActiveCart | null> {
  const file = new File(ensureCartsDirectory(), cartFilename(id));
  if (!file.exists) {
    return null;
  }
  try {
    const parsed = JSON.parse(await file.text()) as Partial<ActiveCart>;
    return normalizeCart(parsed, id, 'Cart 1');
  } catch {
    return null;
  }
}

async function readIndex(): Promise<CartIndexFile | null> {
  const file = new File(ensureCartsDirectory(), CART_INDEX_FILENAME);
  if (!file.exists) {
    return null;
  }
  try {
    const parsed = JSON.parse(await file.text()) as CartIndexFile;
    if (!parsed || !Array.isArray(parsed.order) || parsed.order.length === 0) {
      return null;
    }
    return {
      version: 1,
      activeCartId: parsed.activeCartId,
      order: parsed.order,
    };
  } catch {
    return null;
  }
}

async function migrateLegacyCart(): Promise<CartDeck | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.activeCart);
  if (!raw) {
    return null;
  }

  let parsed: Partial<ActiveCart> = {};
  try {
    parsed = JSON.parse(raw) as Partial<ActiveCart>;
  } catch {
    parsed = {};
  }

  const cart = normalizeCart(parsed, Crypto.randomUUID(), 'Cart 1');
  const deck = createDeck(cart);
  await saveDeck(deck);
  await AsyncStorage.removeItem(STORAGE_KEYS.activeCart);
  return deck;
}

export async function loadDeck(): Promise<CartDeck> {
  const index = await readIndex();
  if (index) {
    const carts: ActiveCart[] = [];
    for (const id of index.order) {
      const cart = await readCartFile(id);
      if (cart) {
        carts.push(cart);
      }
    }
    if (carts.length > 0) {
      await AsyncStorage.removeItem(STORAGE_KEYS.activeCart);
      const activeCartId = carts.some((cart) => cart.id === index.activeCartId)
        ? index.activeCartId
        : carts[0].id;
      return { activeCartId, carts };
    }
  }

  const migrated = await migrateLegacyCart();
  if (migrated) {
    return migrated;
  }

  const cart = createEmptyCart({
    id: Crypto.randomUUID(),
    name: nextDefaultCartName([]),
  });
  const deck = createDeck(cart);
  await saveDeck(deck);
  return deck;
}

export async function saveDeck(deck: CartDeck): Promise<void> {
  const dir = ensureCartsDirectory();
  const keep = new Set<string>([CART_INDEX_FILENAME]);

  for (const cart of deck.carts) {
    const filename = cartFilename(cart.id);
    keep.add(filename);
    writeJson(new File(dir, filename), cart);
  }

  const index: CartIndexFile = {
    version: 1,
    activeCartId: deck.activeCartId,
    order: deck.carts.map((cart) => cart.id),
  };
  writeJson(new File(dir, CART_INDEX_FILENAME), index);

  for (const entry of dir.list()) {
    const name = entry.uri.split('/').pop() ?? '';
    if (name.endsWith('.json') && !keep.has(name)) {
      entry.delete();
    }
  }
}
