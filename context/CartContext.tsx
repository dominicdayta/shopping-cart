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
import * as activeCartRepository from '../storage/activeCartRepository';
import * as receiptRepository from '../storage/receiptRepository';
import * as settingsRepository from '../storage/settingsRepository';
import type { ActiveCart } from '../types/cart';
import type { AppSettings } from '../types/settings';
import { buildCompletedTrip } from '../utils/buildCompletedTrip';
import {
  calculateCartSummary,
  type CartSummary,
} from '../utils/cartCalculations';
import {
  applyAddItem,
  applyDecrementItem,
  applyIncrementItem,
  applyRemoveItem,
  applyTripDescription,
  applyTripName,
  applyUpdateItem,
} from '../utils/cartMutations';
import { nowIso } from '../utils/timestamps';

const SAVE_DEBOUNCE_MS = 300;

export type CartContextValue = {
  activeCart: ActiveCart;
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
  checkout: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [activeCart, setActiveCart] = useState<ActiveCart>(
    activeCartRepository.createEmptyCart()
  );
  const [settings, setSettings] = useState<AppSettings>(
    settingsRepository.defaultSettings()
  );
  const [isLoading, setIsLoading] = useState(true);

  const activeCartRef = useRef(activeCart);
  const settingsRef = useRef(settings);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  activeCartRef.current = activeCart;
  settingsRef.current = settings;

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
      activeCartRepository.save(activeCartRef.current),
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

  useEffect(() => {
    async function load() {
      const [cart, loadedSettings] = await Promise.all([
        activeCartRepository.load(),
        settingsRepository.load(),
      ]);
      setActiveCart(cart);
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
      setActiveCart((prev) =>
        applyAddItem(prev, name, quantity, unitPrice, {
          newItemId: Crypto.randomUUID(),
        })
      );
      scheduleSave();
    },
    [scheduleSave]
  );

  const updateItem = useCallback(
    (id: string, name: string, quantity: number, unitPrice: number) => {
      setActiveCart((prev) => applyUpdateItem(prev, id, name, quantity, unitPrice));
      scheduleSave();
    },
    [scheduleSave]
  );

  const incrementItem = useCallback(
    (id: string) => {
      setActiveCart((prev) => applyIncrementItem(prev, id));
      scheduleSave();
    },
    [scheduleSave]
  );

  const decrementItem = useCallback(
    (id: string) => {
      setActiveCart((prev) => applyDecrementItem(prev, id));
      scheduleSave();
    },
    [scheduleSave]
  );

  const removeItem = useCallback(
    (id: string) => {
      setActiveCart((prev) => applyRemoveItem(prev, id));
      scheduleSave();
    },
    [scheduleSave]
  );

  const setCurrency = useCallback(
    (code: CurrencyCode) => {
      setSettings((prev) => ({ ...prev, currencyCode: code }));
      scheduleSave();
    },
    [scheduleSave]
  );

  const setTripName = useCallback(
    (name: string) => {
      setActiveCart((prev) => applyTripName(prev, name));
      scheduleSave();
    },
    [scheduleSave]
  );

  const setTripDescription = useCallback(
    (description: string) => {
      setActiveCart((prev) => applyTripDescription(prev, description));
      scheduleSave();
    },
    [scheduleSave]
  );

  const checkout = useCallback(async () => {
    const cart = activeCartRef.current;
    const currentSettings = settingsRef.current;
    const trip = buildCompletedTrip(
      cart,
      currentSettings,
      Crypto.randomUUID(),
      nowIso()
    );

    await receiptRepository.saveTrip(trip);
    await activeCartRepository.clear();

    const empty = activeCartRepository.createEmptyCart();
    setActiveCart(empty);
    await flushSave();
  }, [flushSave]);

  const value = useMemo<CartContextValue>(
    () => ({
      activeCart,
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
      checkout,
    }),
    [
      activeCart,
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
