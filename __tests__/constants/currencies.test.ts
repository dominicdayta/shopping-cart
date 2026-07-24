import { CURRENCIES, getCurrencyByCode } from '../../constants/currencies';

describe('currencies', () => {
  it('defines five supported currencies', () => {
    expect(CURRENCIES).toHaveLength(5);
    expect(CURRENCIES.map((c) => c.code)).toEqual([
      'JPY',
      'PHP',
      'USD',
      'EUR',
      'GBP',
    ]);
  });

  it('looks up currency by code', () => {
    expect(getCurrencyByCode('JPY').decimals).toBe(0);
    expect(getCurrencyByCode('USD').symbol).toBe('$');
  });

  it('falls back to USD for unknown codes', () => {
    expect(getCurrencyByCode('UNKNOWN').code).toBe('USD');
  });
});
