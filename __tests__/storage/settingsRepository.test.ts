import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  defaultSettings,
  isCurrencyCode,
  load,
  save,
} from '../../storage/settingsRepository';
import { STORAGE_KEYS } from '../../storage/keys';

describe('settingsRepository', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns default settings', () => {
    expect(defaultSettings()).toEqual({
      currencyCode: 'JPY',
      taxEnabled: false,
      taxRate: 0.1,
      tipEnabled: false,
      tipRate: 0.15,
      tipAppliesTo: 'subtotal',
      fabPosition: null,
    });
  });

  it('loads defaults when nothing stored', async () => {
    expect(await load()).toEqual(defaultSettings());
  });

  it('saves and loads settings with merge over defaults', async () => {
    await save({ ...defaultSettings(), currencyCode: 'JPY', taxEnabled: true });
    const loaded = await load();
    expect(loaded.currencyCode).toBe('JPY');
    expect(loaded.taxEnabled).toBe(true);
    expect(loaded.tipRate).toBe(0.15);
  });

  it('returns defaults for invalid JSON', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.settings, 'not-json');
    expect(await load()).toEqual(defaultSettings());
  });

  it('validates currency codes', () => {
    expect(isCurrencyCode('USD')).toBe(true);
    expect(isCurrencyCode('XYZ')).toBe(false);
  });
});
