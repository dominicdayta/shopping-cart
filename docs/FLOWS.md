# Flows

## App startup

1. `CartProvider` mounts with `isLoading: true`
2. Parallel load: `activeCartRepository.load()` + `settingsRepository.load()`
3. State updated, `isLoading: false`
4. Cart screen renders

## Add item

1. User taps FAB → `AddItemModal` opens
2. User enters name, quantity, price → taps Add
3. Modal validates input
4. `addItem()` called → merge or insert logic
5. `scheduleSave()` debounced
6. Header total updates via `calculateCartSummary()`

## Swipe left (+/-)

1. User swipes left on row
2. Hidden +/- buttons revealed
3. Tap + or − → `incrementItem()` / `decrementItem()`
4. At quantity 0 → item removed
5. Totals update live



## Swipe right (delete)

1. User swipes right on row
2. Red Delete button revealed
3. Tap Delete → `removeItem()`
4. Row removed, totals update



## Change currency

1. User taps hamburger → `SettingsDrawer`
2. User selects currency → `setCurrency()`
3. All prices re-render with new symbol/format



## Background / resume

1. User leaves app → `AppState` → `background`
2. `flushSave()` writes cart + settings immediately
3. User reopens → startup load restores cart



## Checkout (future, logic implemented, no UI)

1. User taps "Done shopping"
2. `checkout()` builds `CompletedTrip` snapshot
3. `receiptRepository.saveTrip()` → CSV + manifest
4. `activeCartRepository.clear()` → new empty cart



## Export trip (future)

1. User selects trip in history
2. `tripShare.shareTripCsv()` → iOS share sheet



## Verify on read (future history UI)

1. `receiptRepository.verifyAllTrips()` on history open
2. Each CSV hash compared to manifest
3. Invalid trips flagged as corrupted

