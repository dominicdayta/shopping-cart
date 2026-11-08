# Descartes

A local-first iPhone shopping cart app built with Expo and React Native. Keep a running list of items, quantities, and prices while you shop, with a live total and a separate cart for each person.

**Expo SDK:** 54 (chosen for compatibility with the App Store version of Expo Go)

## Quick start

### Prerequisites

- Node.js 18+
- For **iOS Simulator**: [Xcode](https://developer.apple.com/xcode/) installed from the Mac App Store (not just Command Line Tools)
- For **physical iPhone**: [Expo Go](https://expo.dev/go) from the App Store

```bash
npm install
```

## Running the app

### Option 1: iOS Simulator (Mac)

Best for day-to-day development on your Mac. No physical iPhone required.

1. Install **Xcode** from the Mac App Store and open it once to accept the license and install components.
2. Start the dev server:

```bash
npx expo start
```

1. Press `i` in the terminal to open the **iOS Simulator**, or run:

```bash
npm run ios
```

The app launches in a simulated iPhone on your Mac screen. Hot reload works as you edit code.

If you see `xcrun simctl` errors, Xcode is not fully installed or selected. Run:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```



### Option 2: Physical iPhone via Expo Go

Best for testing on a real device (touch feel, performance, persistence).

1. Install **Expo Go** from the App Store on your iPhone.
2. On your Mac, start the dev server:

```bash
npx expo start
```

1. Scan the **QR code** with your iPhone camera (or use the Expo Go app scanner).
2. Ensure your Mac and iPhone are on the **same Wi-Fi network**.

> **Tip:** If the QR code doesn't connect, press `s` in the terminal and try **Tunnel** mode.



### Option 3: Web browser (limited)

```bash
npm run web
```

Opens in a browser on your Mac. Swipe gestures and some native behavior differ from iOS. Use the simulator or Expo Go for accurate testing.

## Troubleshooting



### "Project is incompatible with this version of Expo Go"

Expo Go on the App Store only supports **one SDK version at a time**, usually the latest version that has cleared App Store review, not necessarily the newest SDK release.

This project targets **Expo SDK 54** so it works with the current App Store Expo Go. If you still see this error:

1. **Update Expo Go** on your iPhone (App Store → Expo Go → Update).
2. **Restart the dev server** after any dependency changes (`Ctrl+C`, then `npx expo start` again).
3. Make sure you are scanning the QR code from the terminal running in this project.

If you need a newer SDK (e.g. SDK 57) before it ships on the App Store, options include:

- **iOS Simulator** on Mac (Expo CLI can install the matching Expo Go build automatically)
- `eas go`: build a custom Expo Go via TestFlight ([requires Apple Developer account](https://developer.apple.com/programs/))
- **Development build**: recommended for production apps long-term

See [Expo Go device compatibility](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/) for details.

## Testing

The project uses **Jest** with the `jest-expo` preset for unit and integration tests covering calculations, validation, CSV export, storage repositories, and cart context logic.

```bash
# Run all tests
npm test

# Watch mode during development
npm run test:watch

# Coverage report
npm run test:coverage
```



### What is tested


| Area                       | Examples                                             |
| -------------------------- | ---------------------------------------------------- |
| `utils/cartCalculations`   | Subtotal, tax, tip, grand total, item count          |
| `utils/formatCurrency`     | JPY/USD formatting                                   |
| `utils/validateAddItem`    | Form validation rules                                |
| `services/tripCsvExport`   | Canonical CSV output, escaping, stable hashing input |
| `services/tripIntegrity`   | SHA-256 compute and verify                           |
| `storage/*`                | AsyncStorage load/save/clear; trip manifest          |
| `context/CartContext`      | Add, merge, +/-, delete, currency, checkout          |
| `utils/cartMutations`      | Add, merge, increment, decrement, remove             |
| `utils/buildCompletedTrip` | Checkout snapshot builder                            |
| `constants/currencies`     | Currency lookup                                      |


UI components and native swipe gestures are not covered by automated tests. Verify those manually in the iOS Simulator or on device.

## Features (v1)

- Add items with name, quantity, and unit price
- Live running total and item count in the header
- Several carts at once, each with its own total, name, and saved file
- Merge duplicate items (same name + same unit price)
- Swipe right for Edit and Delete; swipe left for quantity controls
- Currency setting (JPY, PHP, USD, EUR, GBP)
- Carts persist across app restarts and iOS memory kills



## Documentation

See the `[docs/](docs/)` folder for architecture, data model, storage, CSV format, flows, API reference, and future development guide.


| Doc                                     | Description                                   |
| --------------------------------------- | --------------------------------------------- |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Layers, dependency rules, directory structure |
| [DATA_MODEL.md](docs/DATA_MODEL.md)     | TypeScript types and field glossary           |
| [STORAGE.md](docs/STORAGE.md)           | Repositories, persistence strategy            |
| [CSV_FORMAT.md](docs/CSV_FORMAT.md)     | Trip export format and integrity hashing      |
| [FLOWS.md](docs/FLOWS.md)               | User flows and sequence diagrams              |
| [API.md](docs/API.md)                   | CartContext and repository interfaces         |
| [FUTURE.md](docs/FUTURE.md)             | Roadmap and extension guide                   |




## Project structure

```
app/           Screens (expo-router)
components/    UI components
context/       CartProvider and state
hooks/         useCart hook
types/         TypeScript type definitions
storage/       Repository layer (AsyncStorage + file system)
services/      CSV export, integrity, sharing
utils/         Calculations, formatting, timestamps, validation
constants/     Currency configuration
docs/          Developer documentation
__tests__/     Jest test suites
```

