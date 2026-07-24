import {
  calculateCartSummary,
  calculateGrandTotal,
  calculateItemCount,
  calculateLineTotal,
  calculateSubtotal,
  calculateTax,
  calculateTip,
} from '../../utils/cartCalculations';
import { makeCartItem, makeSettings } from '../helpers/fixtures';

describe('cartCalculations', () => {
  const items = [
    makeCartItem({ quantity: 2, unitPrice: 120 }),
    makeCartItem({ id: 'item-2', name: 'Eggs', quantity: 1, unitPrice: 350 }),
  ];

  it('calculates line total', () => {
    expect(calculateLineTotal(makeCartItem())).toBe(240);
  });

  it('calculates subtotal', () => {
    expect(calculateSubtotal(items)).toBe(590);
  });

  it('calculates item count as sum of quantities', () => {
    expect(calculateItemCount(items)).toBe(3);
  });

  it('returns zero tax when disabled', () => {
    expect(calculateTax(100, makeSettings())).toBe(0);
  });

  it('calculates tax when enabled', () => {
    expect(
      calculateTax(100, makeSettings({ taxEnabled: true, taxRate: 0.1 }))
    ).toBe(10);
  });

  it('returns zero tip when disabled', () => {
    expect(calculateTip(100, 10, makeSettings())).toBe(0);
  });

  it('calculates tip on subtotal', () => {
    expect(
      calculateTip(
        100,
        10,
        makeSettings({ tipEnabled: true, tipRate: 0.15, tipAppliesTo: 'subtotal' })
      )
    ).toBe(15);
  });

  it('calculates tip after tax', () => {
    expect(
      calculateTip(
        100,
        10,
        makeSettings({ tipEnabled: true, tipRate: 0.1, tipAppliesTo: 'afterTax' })
      )
    ).toBeCloseTo(11);
  });

  it('calculates grand total', () => {
    expect(calculateGrandTotal(100, 10, 5)).toBe(115);
  });

  it('builds cart summary with tax and tip disabled', () => {
    expect(calculateCartSummary(items, makeSettings())).toEqual({
      subtotal: 590,
      tax: 0,
      tip: 0,
      grandTotal: 590,
      itemCount: 3,
    });
  });

  it('builds cart summary with tax and tip enabled', () => {
    const summary = calculateCartSummary(
      items,
      makeSettings({
        taxEnabled: true,
        taxRate: 0.1,
        tipEnabled: true,
        tipRate: 0.1,
        tipAppliesTo: 'afterTax',
      })
    );
    expect(summary.subtotal).toBe(590);
    expect(summary.tax).toBe(59);
    expect(summary.tip).toBeCloseTo(64.9);
    expect(summary.grandTotal).toBeCloseTo(713.9);
    expect(summary.itemCount).toBe(3);
  });
});
