import { File } from 'expo-file-system';
import type { TripManifest, TripManifestEntry } from '../types/receipt';
import { MANIFEST_FILENAME, ensureTripsDirectory } from './paths';

export function createEmptyManifest(): TripManifest {
  return { version: 1, trips: [] };
}

export async function loadManifest(): Promise<TripManifest> {
  ensureTripsDirectory();
  const file = new File(ensureTripsDirectory(), MANIFEST_FILENAME);
  if (!file.exists) {
    return createEmptyManifest();
  }

  try {
    const content = await file.text();
    const parsed = JSON.parse(content) as TripManifest;
    return { version: 1, trips: parsed.trips ?? [] };
  } catch {
    return createEmptyManifest();
  }
}

export async function saveManifest(manifest: TripManifest): Promise<void> {
  ensureTripsDirectory();
  const file = new File(ensureTripsDirectory(), MANIFEST_FILENAME);
  if (!file.exists) {
    file.create({ overwrite: true });
  }
  file.write(JSON.stringify(manifest, null, 2));
}

export async function addEntry(entry: TripManifestEntry): Promise<TripManifest> {
  const manifest = await loadManifest();
  const updated: TripManifest = {
    version: 1,
    trips: [entry, ...manifest.trips.filter((t) => t.id !== entry.id)],
  };
  await saveManifest(updated);
  return updated;
}

export async function removeEntry(id: string): Promise<TripManifest> {
  const manifest = await loadManifest();
  const updated: TripManifest = {
    version: 1,
    trips: manifest.trips.filter((t) => t.id !== id),
  };
  await saveManifest(updated);
  return updated;
}

export async function updateEntryStatus(
  id: string,
  status: TripManifestEntry['status']
): Promise<TripManifest> {
  const manifest = await loadManifest();
  const updated: TripManifest = {
    version: 1,
    trips: manifest.trips.map((t) =>
      t.id === id ? { ...t, status } : t
    ),
  };
  await saveManifest(updated);
  return updated;
}
