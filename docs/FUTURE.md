# Future Development Guide

## 1. Tax and tip calculator

**Exists:** `AppSettings` fields, `calculateTax()`, `calculateTip()` stubs in `cartCalculations.ts`

**Build:**
- Add toggles and rate inputs to `SettingsDrawer`
- Show tax/tip rows in `CartHeader` when enabled
- No storage or context changes needed

**Test:** Enable 10% tax → total updates; enable 15% tip on subtotal vs after-tax

## 2. Trip history screen

**Exists:** `receiptRepository`, `CompletedTrip` type, CSV export, manifest

**Build:**
- `app/history.tsx` screen
- `components/TripListRow.tsx`
- Call `verifyAllTrips()` on mount
- Navigate from settings or header

**Test:** Checkout creates entry; history lists trips with date and total

## 3. Trip name/description editing

**Exists:** `ActiveCart.name/description`, `setTripName()`, `setTripDescription()`

**Build:**
- `components/TripMetadataForm.tsx` on main screen or checkout flow

**Test:** Name persists across restarts; appears in exported CSV

## 4. Checkout button

**Exists:** `checkout()` in CartContext

**Build:**
- `components/CheckoutButton.tsx` on main screen
- Confirm dialog before archive

**Test:** Cart clears after checkout; CSV file created in trips/

## 5. CSV export and share

**Exists:** `tripShare.ts`, `exportToCsv()`

**Build:** Share button on history trip detail

**Test:** Share sheet opens; file opens in Excel with correct data

## 6. CSV import

**Exists:** `tripCsvImport.ts` stub

**Build:** Parse v1 format, verify hash, add to manifest

**Test:** Re-import exported file; corrupted edit rejected

## 7. Spending analytics

**Exists:** `addedAt`, `lastModifiedAt` on every item; timestamps in CSV

**Build:** Analysis screen or export to analytics tool

**Test:** Query items by time range from trip CSVs

## 8. Bulk export

**Build:** Zip all `trips/*.csv` and share

## 9. Standalone iOS build

**Build:** EAS Build; enable `UIFileSharingEnabled` in `app.json` for Files app access

## 10. Cloud sync

**Strategy:** Swap repository implementations; keep `CartContext` and component APIs unchanged
