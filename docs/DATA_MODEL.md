# Data Model

## Entity relationship

- **CartDeck**: the open carts, in order, plus which one is focused
- **ActiveCart**: one live shopping session (its own file under `carts/`)
- **CartItem**: line items in the active cart or snapshotted in a completed trip
- **AppSettings**: global preferences (currency, future tax/tip)
- **CompletedTrip**: immutable archive created on checkout
- **TripManifest**: index of completed trips with SHA-256 hashes

## Types

### CartItem

```typescript
type CartItem = {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  addedAt: string;         // ISO 8601 UTC
  lastModifiedAt: string;  // ISO 8601 UTC
};
```



### ActiveCart

```typescript
type ActiveCart = {
  id: string;
  items: CartItem[];
  name: string;            // friend or cart label, default "Cart N"
  description: string;     // empty in v1 UI
  createdAt: string;
  updatedAt: string;
};
```

### CartDeck

```typescript
type CartDeck = {
  activeCartId: string;
  carts: ActiveCart[];
};
```



### AppSettings

```typescript
type AppSettings = {
  currencyCode: 'JPY' | 'PHP' | 'USD' | 'EUR' | 'GBP';
  taxEnabled: boolean;       // default false
  taxRate: number;           // default 0.10
  tipEnabled: boolean;       // default false
  tipRate: number;           // default 0.15
  tipAppliesTo: 'subtotal' | 'afterTax';
  fabPosition: { x: number; y: number } | null;
};
```



### CompletedTrip

```typescript
type CompletedTrip = {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  completedAt: string;
  items: CartItem[];
  currencyCode: string;
  subtotal: number;
  taxAmount: number;
  tipAmount: number;
  grandTotal: number;
};
```



### TripManifestEntry

```typescript
type TripManifestEntry = {
  id: string;
  filename: string;
  sha256: string;
  name: string;
  createdAt: string;
  completedAt: string;
  grandTotal: number;
  currencyCode: string;
  status: 'valid' | 'corrupted' | 'missing';
};
```



## Field glossary


| Field                     | Set when          | Updated when           | v1 UI |
| ------------------------- | ----------------- | ---------------------- | ----- |
| `ActiveCart.id`           | New cart created  | Never                  | No    |
| `ActiveCart.createdAt`    | New cart created  | Never                  | No    |
| `ActiveCart.updatedAt`    | Any cart mutation | Every mutation         | No    |
| `ActiveCart.name`         | Default `Cart N`  | Rename dialog          | Yes   |
| `ActiveCart.description`  | Default `""`      | `setTripDescription()` | No    |
| `CartItem.addedAt`        | Item first added  | Never                  | No    |
| `CartItem.lastModifiedAt` | Item added        | Merge, +/-, add        | No    |




## Timestamp rules


| Action                    | `addedAt` | `lastModifiedAt` |
| ------------------------- | --------- | ---------------- |
| Add new item              | now       | now              |
| Merge (same name + price) | unchanged | now              |
| Increment / decrement     | unchanged | now              |
| Delete                    | —         | —                |




## Duplicate merge rule

When adding an item, find existing row where `name` matches (case-insensitive trim) **and** `unitPrice` matches. If found, add to `quantity` and update `lastModifiedAt`.

## Defaults

**New ActiveCart:** empty items, `name` set to the next `Cart N` label, `description=""`, `createdAt` and `updatedAt` set to now. A blank rename keeps that default label instead of storing an empty string.

**New CartDeck:** one cart, and that cart is focused. Closing the last cart immediately opens a replacement blank cart.

**New CartItem:** uuid id, `addedAt` and `lastModifiedAt` set to now.

**AppSettings:** `currencyCode: 'USD'`, tax/tip disabled with rates pre-set for future use.