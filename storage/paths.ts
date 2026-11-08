import { Directory, Paths } from 'expo-file-system';

export const TRIPS_DIR_NAME = 'trips';
export const MANIFEST_FILENAME = 'manifest.json';
export const CARTS_DIR_NAME = 'carts';
export const CART_INDEX_FILENAME = 'index.json';

export function getTripsDirectory(): Directory {
  return new Directory(Paths.document, TRIPS_DIR_NAME);
}

export function ensureTripsDirectory(): Directory {
  const dir = getTripsDirectory();
  if (!dir.exists) {
    dir.create({ idempotent: true });
  }
  return dir;
}

export function getManifestPath(): string {
  return `${getTripsDirectory().uri}/${MANIFEST_FILENAME}`;
}

export function getCartsDirectory(): Directory {
  return new Directory(Paths.document, CARTS_DIR_NAME);
}

export function ensureCartsDirectory(): Directory {
  const dir = getCartsDirectory();
  if (!dir.exists) {
    dir.create({ idempotent: true });
  }
  return dir;
}
