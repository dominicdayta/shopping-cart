# API Reference

## useCart() / CartContextValue

```typescript
type CartContextValue = {
  activeCart: ActiveCart;
  settings: AppSettings;
  summary: CartSummary;
  isLoading: boolean;

  addItem(name: string, quantity: number, unitPrice: number): void;
  incrementItem(id: string): void;
  decrementItem(id: string): void;
  removeItem(id: string): void;

  setCurrency(code: CurrencyCode): void;
  setTripName(name: string): void;
  setTripDescription(description: string): void;

  checkout(): Promise<void>;
};
```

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
