import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CurrencyCode } from '../constants/currencies';
import type { AppSettings } from '../types/settings';
import { STORAGE_KEYS } from './keys';

export function defaultSettings(): AppSettings {
  return {
    currencyCode: 'JPY',
    taxEnabled: false,
    taxRate: 0.1,
    tipEnabled: false,
    tipRate: 0.15,
    tipAppliesTo: 'subtotal',
  };
}

export async function load(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(STORAGE_KEYS.settings);
  if (!raw) {
    return defaultSettings();
  }

  try {
    return { ...defaultSettings(), ...JSON.parse(raw) };
  } catch {
    return defaultSettings();
  }
}

export async function save(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
}

export function isCurrencyCode(value: string): value is CurrencyCode {
  return ['JPY', 'PHP', 'USD', 'EUR', 'GBP'].includes(value);
}
