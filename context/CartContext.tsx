import * as Crypto from 'expo-crypto';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import type { CurrencyCode } from '../constants/currencies';
import * as cartDeckRepository from '../storage/cartDeckRepository';
import * as receiptRepository from '../storage/receiptRepository';
import * as settingsRepository from '../storage/settingsRepository';
import { createEmptyCart } from '../storage/activeCartRepository';
import type { ActiveCart, CartDeck } from '../types/cart';
import type { AppSettings, FabPosition } from '../types/settings';
import { buildCompletedTrip } from '../utils/buildCompletedTrip';
import {
  calculateCartSummary,
  type CartSummary,
} from '../utils/cartCalculations';
import {
  addCart as addCartToDeck,
  getActiveCart,
  mapActiveCart,
  nextDefaultCartName,
  removeCart as removeCartFromDeck,
  renameCart as renameCartInDeck,
  replaceCart,
  selectCart as selectCartInDeck,
} from '../utils/cartDeck';
import {
  applyAddItem,
  applyDecrementItem,
  applyIncrementItem,
  applyRemoveItem,
  applyTripDescription,
  applyUpdateItem,
} from '../utils/cartMutations';
import { nowIso } from '../utils/timestamps';

const SAVE_DEBOUNCE_MS = 300;

function freshCart(existing: Array<{ name: string }>): ActiveCart {
  return createEmptyCart({
    id: Crypto.randomUUID(),
    name: nextDefaultCartName(existing),
  });
}

function initialDeck(): CartDeck {
  const cart = freshCart([]);
  return { activeCartId: cart.id, carts: [cart] };
}

export type CartContextValue = {
  activeCart: ActiveCart;
  carts: ActiveCart[];
  settings: AppSettings;
  summary: CartSummary;
  isLoading: boolean;
  addItem: (name: string, quantity: number, unitPrice: number) => void;
  updateItem: (id: string, name: string, quantity: number, unitPrice: number) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  removeItem: (id: string) => void;
  setCurrency: (code: CurrencyCode) => void;
  setTripName: (name: string) => void;
  setTripDescription: (description: string) => void;
  setFabPosition: (position: FabPosition) => void;
  addCart: () => void;
  closeCart: (id: string) => void;
  selectCart: (id: string) => void;
  renameCart: (id: string, name: string) => void;
  checkout: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [deck, setDeck] = useState<CartDeck>(initialDeck);
  const [settings, setSettings] = useState<AppSettings>(
    settingsRepository.defaultSettings()
  );
  const [isLoading, setIsLoading] = useState(true);

  const deckRef = useRef(deck);
  const settingsRef = useRef(settings);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  deckRef.current = deck;
  settingsRef.current = settings;

  const activeCart = useMemo(() => getActiveCart(deck), [deck]);

  const summary = useMemo(
    () => calculateCartSummary(activeCart.items, settings),
    [activeCart.items, settings]
  );

  const flushSave = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    await Promise.all([
      cartDeckRepository.saveDeck(deckRef.current),
      settingsRepository.save(settingsRef.current),
    ]);
  }, []);

  const scheduleSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      void flushSave();
    }, SAVE_DEBOUNCE_MS);
  }, [flushSave]);

  const commitDeck = useCallback(
    (next: CartDeck) => {
      deckRef.current = next;
      setDeck(next);
      scheduleSave();
    },
    [scheduleSave]
  );

  useEffect(() => {
    async function load() {
      const [loadedDeck, loadedSettings] = await Promise.all([
        cartDeckRepository.loadDeck(),
        settingsRepository.load(),
      ]);
      deckRef.current = loadedDeck;
      settingsRef.current = loadedSettings;
      setDeck(loadedDeck);
      setSettings(loadedSettings);
      setIsLoading(false);
    }
    void load();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'background' || nextState === 'inactive') {
          void flushSave();
        }
      }
    );
    return () => subscription.remove();
  }, [flushSave]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const addItem = useCallback(
    (name: string, quantity: number, unitPrice: number) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) =>
          applyAddItem(cart, name, quantity, unitPrice, {
            newItemId: Crypto.randomUUID(),
          })
        )
      );
    },
    [commitDeck]
  );

  const updateItem = useCallback(
    (id: string, name: string, quantity: number, unitPrice: number) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) =>
          applyUpdateItem(cart, id, name, quantity, unitPrice)
        )
      );
    },
    [commitDeck]
  );

  const incrementItem = useCallback(
    (id: string) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) => applyIncrementItem(cart, id))
      );
    },
    [commitDeck]
  );

  const decrementItem = useCallback(
    (id: string) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) => applyDecrementItem(cart, id))
      );
    },
    [commitDeck]
  );

  const removeItem = useCallback(
    (id: string) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) => applyRemoveItem(cart, id))
      );
    },
    [commitDeck]
  );

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      const next = { ...settingsRef.current, currencyCode: code };
      settingsRef.current = next;
      setSettings(next);
      scheduleSave();
    },
    [scheduleSave]
  );

  const renameCart = useCallback(
    (id: string, name: string) => {
      commitDeck(renameCartInDeck(deckRef.current, id, name));
    },
    [commitDeck]
  );

  const setTripName = useCallback(
    (name: string) => {
      renameCart(getActiveCart(deckRef.current).id, name);
    },
    [renameCart]
  );

  const setTripDescription = useCallback(
    (description: string) => {
      commitDeck(
        mapActiveCart(deckRef.current, (cart) =>
          applyTripDescription(cart, description)
        )
      );
    },
    [commitDeck]
  );

  const setFabPosition = useCallback(
    (position: FabPosition) => {
      const next = { ...settingsRef.current, fabPosition: position };
      settingsRef.current = next;
      setSettings(next);
      scheduleSave();
    },
    [scheduleSave]
  );

  const addCart = useCallback(() => {
    const cart = freshCart(deckRef.current.carts);
    commitDeck(addCartToDeck(deckRef.current, cart));
  }, [commitDeck]);

  const closeCart = useCallback(
    (id: string) => {
      const remaining = deckRef.current.carts.filter((cart) => cart.id !== id);
      const replacement = freshCart(remaining);
      commitDeck(removeCartFromDeck(deckRef.current, id, replacement));
    },
    [commitDeck]
  );

  const selectCart = useCallback(
    (id: string) => {
      const next = selectCartInDeck(deckRef.current, id);
      if (next.activeCartId === deckRef.current.activeCartId) {
        return;
      }
      commitDeck(next);
    },
    [commitDeck]
  );

  const checkout = useCallback(async () => {
    const current = deckRef.current;
    const cart = getActiveCart(current);
    const trip = buildCompletedTrip(
      cart,
      settingsRef.current,
      Crypto.randomUUID(),
      nowIso()
    );

    await receiptRepository.saveTrip(trip);

    const others = current.carts.filter((item) => item.id !== cart.id);
    const replacement = freshCart(others);
    const next = replaceCart(current, cart.id, replacement);
    deckRef.current = next;
    setDeck(next);
    await flushSave();
  }, [flushSave]);

  const value = useMemo<CartContextValue>(
    () => ({
      activeCart,
      carts: deck.carts,
      settings,
      summary,
      isLoading,
      addItem,
      updateItem,
      incrementItem,
      decrementItem,
      removeItem,
      setCurrency,
      setTripName,
      setTripDescription,
      setFabPosition,
      addCart,
      closeCart,
      selectCart,
      renameCart,
      checkout,
    }),
    [
      activeCart,
      deck.carts,
      settings,
      summary,
      isLoading,
      addItem,
      updateItem,
      incrementItem,
      decrementItem,
      removeItem,
      setCurrency,
      setTripName,
      setTripDescription,
      setFabPosition,
      addCart,
      closeCart,
      selectCart,
      renameCart,
      checkout,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCartContext(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCartContext must be used within CartProvider');
  }
  return context;
}
