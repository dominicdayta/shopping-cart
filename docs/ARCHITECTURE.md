# Architecture

## Stack

| Layer | Technology |
|-------|------------|
| Dev tooling | Node.js, npm, Expo CLI |
| UI | React Native, Expo Router |
| Language | TypeScript |
| Active cart storage | AsyncStorage |
| Trip storage | expo-file-system (CSV + manifest) |
| Integrity | expo-crypto (SHA-256) |

## Layer diagram

```
UI (app/, components/)
  ↓
Domain (context/CartContext, utils/cartCalculations, types/)
  ↓
Data (storage/*, services/*)
  ↓
Disk (AsyncStorage, trips/*.csv, manifest.json)
```

## Dependency rules

| Layer | May import from | Must not import |
|-------|----------------|-----------------|
| `app/`, `components/` | `context/`, `hooks/`, `utils/formatCurrency` | `storage/`, `services/` |
| `context/` | `storage/`, `services/`, `utils/`, `types/` | `components/` |
| `storage/` | `services/`, `types/`, `utils/` | `context/`, `components/` |
| `services/` | `types/`, `utils/` | `context/`, `storage/` |
| `utils/`, `types/` | each other only | everything else |

## Directory structure

| Path | Purpose |
|------|---------|
| `app/_layout.tsx` | Root layout, gesture handler, CartProvider |
| `app/index.tsx` | Main cart screen |
| `components/` | Presentational UI components |
| `context/CartContext.tsx` | Global cart state and mutations |
| `hooks/useCart.ts` | Thin hook over CartContext |
| `types/` | CartItem, ActiveCart, AppSettings, CompletedTrip |
| `storage/` | Repository modules for persistence |
| `services/` | CSV export/import, hashing, sharing |
| `utils/` | Pure calculation and formatting helpers |
| `constants/` | Currency list |

## Where to add features

| Feature | Primary files |
|---------|---------------|
| Tax/tip UI | `types/settings.ts`, `utils/cartCalculations.ts`, `components/CartHeader.tsx`, `components/SettingsDrawer.tsx` |
| Trip history screen | `app/history.tsx`, `components/TripListRow.tsx`, `storage/receiptRepository.ts` |
| Trip name/description UI | `components/TripMetadataForm.tsx`, `context/CartContext.tsx` |
| Checkout button | `components/CheckoutButton.tsx`, wire `checkout()` |
| CSV share | `services/tripShare.ts`, history screen |
| CSV import | `services/tripCsvImport.ts`, `app/_layout.tsx` |
| Cloud sync | Replace `storage/*` internals; keep repository interfaces |
