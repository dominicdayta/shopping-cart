const mockFileContents = new Map<string, string>();
const mockFileExists = new Set<string>();

jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    exists: boolean;

    constructor(...uris: Array<{ uri: string } | string>) {
      const parts = uris.map((entry) => (typeof entry === 'string' ? entry : entry.uri));
      this.uri = parts.join('/').replace(/\/+/g, '/');
      this.exists = mockFileExists.has(this.uri);
    }

    async text() {
      return mockFileContents.get(this.uri) ?? '';
    }

    create() {
      mockFileExists.add(this.uri);
      this.exists = true;
    }

    write(content: string) {
      mockFileContents.set(this.uri, content);
      mockFileExists.add(this.uri);
      this.exists = true;
    }

    delete() {
      mockFileContents.delete(this.uri);
      mockFileExists.delete(this.uri);
      this.exists = false;
    }
  }

  class MockDirectory {
    uri: string;
    exists: boolean;

    constructor(...uris: Array<{ uri: string } | string>) {
      const parts = uris.map((entry) => (typeof entry === 'string' ? entry : entry.uri));
      this.uri = parts.join('/').replace(/\/+/g, '/');
      this.exists = true;
    }

    create() {
      this.exists = true;
    }

    list() {
      const prefix = this.uri.endsWith('/') ? this.uri : `${this.uri}/`;
      const found: MockFile[] = [];
      for (const uri of mockFileExists) {
        if (!uri.startsWith(prefix)) {
          continue;
        }
        const rest = uri.slice(prefix.length);
        if (!rest || rest.includes('/')) {
          continue;
        }
        found.push(new MockFile(uri));
      }
      return found;
    }
  }

  return {
    File: MockFile,
    Directory: MockDirectory,
    Paths: {
      document: { uri: 'file:///doc' },
    },
  };
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadDeck, saveDeck } from '../../storage/cartDeckRepository';
import { createEmptyCart } from '../../storage/activeCartRepository';
import { STORAGE_KEYS } from '../../storage/keys';
import { makeCartItem } from '../helpers/fixtures';

describe('cartDeckRepository', () => {
  beforeEach(async () => {
    mockFileContents.clear();
    mockFileExists.clear();
    await AsyncStorage.clear();
  });

  it('creates Cart 1 when nothing is stored', async () => {
    const deck = await loadDeck();
    expect(deck.carts).toHaveLength(1);
    expect(deck.carts[0].name).toBe('Cart 1');
    expect(deck.carts[0].id).toBe('test-uuid-0001');
    expect(deck.activeCartId).toBe(deck.carts[0].id);

    const again = await loadDeck();
    expect(again.carts[0].id).toBe(deck.carts[0].id);
  });

  it('migrates a legacy single cart into its own file', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.activeCart,
      JSON.stringify({
        items: [makeCartItem()],
        name: 'Alex',
        description: '',
        createdAt: '2026-07-24T10:00:00.000Z',
        updatedAt: '2026-07-24T10:00:00.000Z',
      })
    );

    const deck = await loadDeck();
    expect(await AsyncStorage.getItem(STORAGE_KEYS.activeCart)).toBeNull();
    expect(deck.carts).toHaveLength(1);
    expect(deck.carts[0].name).toBe('Alex');
    expect(deck.carts[0].items[0].name).toBe('Milk');

    const again = await loadDeck();
    expect(again.carts[0].name).toBe('Alex');
    expect(again.carts[0].items).toHaveLength(1);
  });

  it('names a blank legacy cart Cart 1', async () => {
    await AsyncStorage.setItem(
      STORAGE_KEYS.activeCart,
      JSON.stringify({
        items: [],
        name: '   ',
        description: '',
        createdAt: '2026-07-24T10:00:00.000Z',
        updatedAt: '2026-07-24T10:00:00.000Z',
      })
    );

    const deck = await loadDeck();
    expect(deck.carts[0].name).toBe('Cart 1');
  });

  it('round-trips each cart in its own file and drops removed carts', async () => {
    const first = { ...createEmptyCart({ id: 'cart-a', name: 'Alex' }), items: [makeCartItem()] };
    const second = createEmptyCart({ id: 'cart-b', name: 'Cart 2' });
    await saveDeck({ activeCartId: 'cart-b', carts: [first, second] });

    const loaded = await loadDeck();
    expect(loaded.activeCartId).toBe('cart-b');
    expect(loaded.carts.map((cart) => cart.id)).toEqual(['cart-a', 'cart-b']);
    expect(loaded.carts[0].items).toHaveLength(1);

    await saveDeck({ activeCartId: 'cart-a', carts: [first] });
    const remaining = await loadDeck();
    expect(remaining.carts.map((cart) => cart.id)).toEqual(['cart-a']);

    const leftover = [...mockFileExists].filter((uri) => uri.endsWith('cart-b.json'));
    expect(leftover).toEqual([]);
  });
});
