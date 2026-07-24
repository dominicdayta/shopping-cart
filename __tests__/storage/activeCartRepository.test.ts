import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  clear,
  createEmptyCart,
  load,
  save,
} from '../../storage/activeCartRepository';
import { STORAGE_KEYS } from '../../storage/keys';
import { makeCartItem } from '../helpers/fixtures';

describe('activeCartRepository', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('creates empty cart with metadata defaults', () => {
    const cart = createEmptyCart();
    expect(cart.items).toEqual([]);
    expect(cart.name).toBe('');
    expect(cart.description).toBe('');
    expect(cart.createdAt).toBeTruthy();
    expect(cart.updatedAt).toBeTruthy();
  });

  it('returns empty cart when nothing stored', async () => {
    const cart = await load();
    expect(cart.items).toEqual([]);
  });

  it('saves and loads cart', async () => {
    const cart = {
      ...createEmptyCart(),
      name: 'Run',
      items: [makeCartItem()],
    };
    await save(cart);
    const loaded = await load();
    expect(loaded.name).toBe('Run');
    expect(loaded.items).toHaveLength(1);
    expect(loaded.items[0].name).toBe('Milk');
  });

  it('returns empty cart for invalid JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.activeCart, '{bad json');
    const cart = await load();
    expect(cart.items).toEqual([]);
  });

  it('clears stored cart', async () => {
    await save({ ...createEmptyCart(), items: [makeCartItem()] });
    await clear();
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.activeCart);
    expect(raw).toBeNull();
  });
});
