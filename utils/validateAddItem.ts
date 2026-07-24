export function validateAddItemInput(
  name: string,
  quantity: string,
  unitPrice: string
): { valid: true; name: string; quantity: number; unitPrice: number } | { valid: false; error: string } {
  const trimmedName = name.trim();
  const parsedQuantity = Number(quantity);
  const parsedPrice = parseFloat(unitPrice);

  if (!trimmedName) {
    return { valid: false, error: 'Item name is required' };
  }
  if (
    !Number.isFinite(parsedQuantity) ||
    !Number.isInteger(parsedQuantity) ||
    parsedQuantity <= 0
  ) {
    return { valid: false, error: 'Quantity must be a positive whole number' };
  }
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    return { valid: false, error: 'Price must be a non-negative number' };
  }

  return {
    valid: true,
    name: trimmedName,
    quantity: parsedQuantity,
    unitPrice: parsedPrice,
  };
}
