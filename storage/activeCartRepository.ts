import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ActiveCart } from '../types/cart';
import { nowIso } from '../utils/timestamps';
import { STORAGE_KEYS } from './keys';

export function createEmptyCart(): ActiveCart {
  const now = nowIso();
  return {
    items: [],
    name: '',
    description: '',
    createdAt: now,
    updatedAt: now,
  };
}

export async function load(): Promise<ActiveCart> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.activeCart);
  if (!raw) {
    return createEmptyCart();
  }

  try {
    const parsed = JSON.parse(raw) as ActiveCart;
    return {
      ...createEmptyCart(),
      ...parsed,
      items: parsed.items ?? [],
    };
  } catch {
    return createEmptyCart();
  }
}

export async function save(cart: ActiveCart): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.activeCart, JSON.stringify(cart));
}

export async function clear(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.activeCart);
}
