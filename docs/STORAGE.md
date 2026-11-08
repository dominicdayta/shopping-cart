# Storage

## Repositories

### cartDeckRepository

```typescript
loadDeck(): Promise<CartDeck>
saveDeck(deck: CartDeck): Promise<void>
```

**Files:** one JSON file per open cart, plus an index.

```
<DocumentDirectory>/carts/
├── index.json          # { version, activeCartId, order }
├── <cart-id>.json
└── ...
```

`createEmptyCart()` still lives in `activeCartRepository`. The legacy AsyncStorage key `@shopping-cart/active-cart` is read once on first launch, copied into `carts/`, then removed.

### settingsRepository

```typescript
defaultSettings(): AppSettings
load(): Promise<AppSettings>
save(settings: AppSettings): Promise<void>
```

**Key:** `@shopping-cart/settings` (AsyncStorage JSON)

### receiptRepository

```typescript
saveTrip(trip: CompletedTrip): Promise<TripManifestEntry>
listTrips(): Promise<TripManifestEntry[]>
getTrip(id: string): Promise<CompletedTrip | null>
verifyAllTrips(): Promise<TripManifest>
deleteTrip(id: string): Promise<void>
```

**Storage:** `trips/*.csv` + `trips/manifest.json` in app document directory.

## File layout

```
<DocumentDirectory>/
├── carts/
│   ├── index.json
│   └── <cart-id>.json
└── trips/
    ├── manifest.json
    ├── 2026-07-24T14-30-22_abc12345.csv
    └── ...
```



## Persistence strategy

1. **Load on start**: `CartProvider` loads the cart deck + settings before rendering.
2. **Debounced save (300ms)**: scheduled after every mutation. Each open cart is written to its own file, and files for closed carts are deleted.
3. **Immediate flush**: on `AppState` `background` or `inactive`.
4. **Checkout** writes that cart's trip CSV, then replaces only that cart with a blank one.



## Atomic CSV write

1. Write content to `.filename.csv.tmp`
2. Compute SHA-256 and verify written content
3. Move temp file to final filename
4. Update `manifest.json` with hash and metadata



## Corruption detection

On read, recompute SHA-256 of CSV bytes and compare to manifest entry. Mismatch → `status: 'corrupted'`. Missing file → `status: 'missing'`.