import { formatCurrency, formatNumberForCurrency } from '../../utils/formatCurrency';

describe('formatCurrency', () => {
  it('formats JPY without decimals', () => {
    expect(formatCurrency(1240, 'JPY')).toBe('¥1,240');
  });

  it('formats USD with two decimals', () => {
    expect(formatCurrency(12.5, 'USD')).toBe('$12.50');
  });

  it('formats EUR', () => {
    expect(formatCurrency(99.9, 'EUR')).toBe('€99.90');
  });

  it('falls back to USD for unknown codes', () => {
    expect(formatCurrency(10, 'UNKNOWN')).toBe('$10.00');
  });
});

describe('formatNumberForCurrency', () => {
  it('rounds JPY to integer string', () => {
    expect(formatNumberForCurrency(120.7, 'JPY')).toBe('121');
  });

  it('strips trailing zeros for USD', () => {
    expect(formatNumberForCurrency(12.5, 'USD')).toBe('12.5');
    expect(formatNumberForCurrency(12, 'USD')).toBe('12');
  });
});
