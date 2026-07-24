import { validateAddItemInput } from '../../utils/validateAddItem';

describe('validateAddItemInput', () => {
  it('accepts valid input', () => {
    expect(validateAddItemInput('  Milk  ', '2', '12.5')).toEqual({
      valid: true,
      name: 'Milk',
      quantity: 2,
      unitPrice: 12.5,
    });
  });

  it('rejects empty name', () => {
    expect(validateAddItemInput('   ', '1', '10')).toEqual({
      valid: false,
      error: 'Item name is required',
    });
  });

  it('rejects non-positive quantity', () => {
    expect(validateAddItemInput('Milk', '0', '10')).toEqual({
      valid: false,
      error: 'Quantity must be a positive whole number',
    });
  });

  it('rejects fractional quantity', () => {
    expect(validateAddItemInput('Milk', '1.5', '10')).toEqual({
      valid: false,
      error: 'Quantity must be a positive whole number',
    });
  });

  it('rejects negative price', () => {
    expect(validateAddItemInput('Milk', '1', '-1')).toEqual({
      valid: false,
      error: 'Price must be a non-negative number',
    });
  });

  it('accepts zero price', () => {
    expect(validateAddItemInput('Free sample', '1', '0')).toEqual({
      valid: true,
      name: 'Free sample',
      quantity: 1,
      unitPrice: 0,
    });
  });
});
