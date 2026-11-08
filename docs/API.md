# API Reference

## useCart() / CartContextValue

```typescript
type CartContextValue = {
  activeCart: ActiveCart;
  carts: ActiveCart[];
  settings: AppSettings;
  summary: CartSummary;
  isLoading: boolean;

  addItem(name: string, quantity: number, unitPrice: number): void;
  updateItem(id: string, name: string, quantity: number, unitPrice: number): void;
  incrementItem(id: string): void;
  decrementItem(id: string): void;
  removeItem(id: string): void;

  setCurrency(code: CurrencyCode): void;
  setTripName(name: string): void;
  setTripDescription(description: string): void;
  setFabPosition(position: { x: number; y: number }): void;

  addCart(): void;
  closeCart(id: string): void;
  selectCart(id: string): void;
  renameCart(id: string, name: string): void;

  checkout(): Promise<void>;
};
```

Item edits, rename, and checkout apply to the focused cart only. `addCart` appends a blank cart and focuses it. `closeCart` removes that cart; if it was the last one, a new blank cart replaces it. `renameCart` stores a trimmed name, or `Cart N` when the input is blank. `checkout` archives the focused cart as its own trip CSV and replaces that cart with a blank one.

## CartSummary

```typescript
type CartSummary = {
  subtotal: number;
  tax: number;
  tip: number;
  grandTotal: number;
  itemCount: number;
};
```

## cartCalculations

```typescript
calculateLineTotal(item: CartItem): number
calculateSubtotal(items: CartItem[]): number
calculateItemCount(items: CartItem[]): number
calculateTax(subtotal: number, settings: AppSettings): number
calculateTip(subtotal: number, tax: number, settings: AppSettings): number
calculateGrandTotal(subtotal: number, tax: number, tip: number): number
calculateCartSummary(items: CartItem[], settings: AppSettings): CartSummary
```

## tripCsvExport

```typescript
exportToCsv(trip: CompletedTrip): string
importFromCsv(content: string): CompletedTrip  // throws — not implemented
```

## tripIntegrity

```typescript
computeSha256(content: string): Promise<string>
verify(content: string, expectedHash: string): Promise<boolean>
```

## tripShare

```typescript
shareTripCsv(filepath: string): Promise<void>
```

## formatCurrency

```typescript
formatCurrency(amount: number, currencyCode: string): string
```
