# Storage

## Repositories

### activeCartRepository

```typescript
createEmpty(): ActiveCart
load(): Promise<ActiveCart>
save(cart: ActiveCart): Promise<void>
clear(): Promise<void>
```

**Key:** `@shopping-cart/active-cart` (AsyncStorage JSON)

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
<DocumentDirectory>/trips/
├── manifest.json
├── 2026-07-24T14-30-22_abc12345.csv
└── ...
```



## Persistence strategy

1. **Load on start**: `CartProvider` loads cart + settings before rendering.
2. **Debounced save (300ms)**: scheduled after every mutation.
3. **Immediate flush**: on `AppState` `background` or `inactive`.



## Atomic CSV write

1. Write content to `.filename.csv.tmp`
2. Compute SHA-256 and verify written content
3. Move temp file to final filename
4. Update `manifest.json` with hash and metadata



## Corruption detection

On read, recompute SHA-256 of CSV bytes and compare to manifest entry. Mismatch → `status: 'corrupted'`. Missing file → `status: 'missing'`.