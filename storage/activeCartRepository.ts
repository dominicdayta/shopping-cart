import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ActiveCart } from '../types/cart';
import { nowIso } from '../utils/timestamps';
import { STORAGE_KEYS } from './keys';

export function createEmptyCart(options?: {
  id?: string;
  name?: string;
  now?: string;
}): ActiveCart {
  const now = options?.now ?? nowIso();
  return {
    id: options?.id ?? '',
    items: [],
    name: options?.name ?? '',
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
    const base = createEmptyCart();
    return {
      ...base,
      ...parsed,
      id: parsed.id || base.id,
      name: parsed.name ?? '',
      description: parsed.description ?? '',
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
