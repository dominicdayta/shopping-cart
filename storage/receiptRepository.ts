import { File } from 'expo-file-system';
import type { CompletedTrip, TripManifest, TripManifestEntry } from '../types/receipt';
import { exportToCsv } from '../services/tripCsvExport';
import { computeSha256, verify } from '../services/tripIntegrity';
import { ensureTripsDirectory } from './paths';
import {
  addEntry,
  loadManifest,
  removeEntry,
  saveManifest,
  updateEntryStatus,
} from './tripManifest';

function buildFilename(trip: CompletedTrip): string {
  const date = trip.completedAt.replace(/[:.]/g, '-').slice(0, 19);
  const shortId = trip.id.split('-')[0];
  return `${date}_${shortId}.csv`;
}

async function writeTripFile(filename: string, content: string): Promise<void> {
  const dir = ensureTripsDirectory();
  const tempName = `.${filename}.tmp`;
  const tempFile = new File(dir, tempName);
  const finalFile = new File(dir, filename);

  if (tempFile.exists) {
    tempFile.delete();
  }
  tempFile.create({ overwrite: true });
  tempFile.write(content);

  const hash = await computeSha256(content);
  const written = await tempFile.text();
  const valid = await verify(written, hash);
  if (!valid) {
    tempFile.delete();
    throw new Error('Failed to verify trip file after write');
  }

  if (finalFile.exists) {
    finalFile.delete();
  }
  await tempFile.move(finalFile);
}

export async function saveTrip(trip: CompletedTrip): Promise<TripManifestEntry> {
  const content = exportToCsv(trip);
  const sha256 = await computeSha256(content);
  const filename = buildFilename(trip);

  await writeTripFile(filename, content);

  const entry: TripManifestEntry = {
    id: trip.id,
    filename,
    sha256,
    name: trip.name,
    createdAt: trip.createdAt,
    completedAt: trip.completedAt,
    grandTotal: trip.grandTotal,
    currencyCode: trip.currencyCode,
    status: 'valid',
  };

  await addEntry(entry);
  return entry;
}

export async function listTrips(): Promise<TripManifestEntry[]> {
  const manifest = await loadManifest();
  return manifest.trips;
}

export async function getTrip(id: string): Promise<CompletedTrip | null> {
  const manifest = await loadManifest();
  const entry = manifest.trips.find((t) => t.id === id);
  if (!entry) {
    return null;
  }

  const dir = ensureTripsDirectory();
  const file = new File(dir, entry.filename);
  if (!file.exists) {
    await updateEntryStatus(id, 'missing');
    return null;
  }

  const content = await file.text();
  const valid = await verify(content, entry.sha256);
  if (!valid) {
    await updateEntryStatus(id, 'corrupted');
    return null;
  }

  return parseTripFromCsv(content, entry);
}

function parseTripFromCsv(
  content: string,
  entry: TripManifestEntry
): CompletedTrip {
  const lines = content.split('\n');
  const metadata: Record<string, string> = {};

  for (const line of lines) {
    if (line.startsWith('# ')) {
      const body = line.slice(2);
      const commaIndex = body.indexOf(',');
      if (commaIndex > -1) {
        metadata[body.slice(0, commaIndex)] = body.slice(commaIndex + 1);
      }
    }
  }

  const headerIndex = lines.findIndex((l) =>
    l.startsWith('name,quantity,unit_price')
  );
  const itemLines = lines.slice(headerIndex + 1).filter((l) => l.trim());

  const items = itemLines.map((line) => {
    const fields = parseCsvFields(line);
    return {
      id: `${entry.id}-${fields[0]}`,
      name: fields[0],
      quantity: Number(fields[1]),
      unitPrice: Number(fields[2]),
      addedAt: fields[4],
      lastModifiedAt: fields[5],
    };
  });

  return {
    id: metadata.trip_id ?? entry.id,
    name: metadata.name ?? entry.name,
    description: metadata.description ?? '',
    createdAt: metadata.created_at ?? entry.createdAt,
    completedAt: metadata.completed_at ?? entry.completedAt,
    items,
    currencyCode: metadata.currency ?? entry.currencyCode,
    subtotal: Number(metadata.subtotal ?? 0),
    taxAmount: Number(metadata.tax ?? 0),
    tipAmount: Number(metadata.tip ?? 0),
    grandTotal: Number(metadata.grand_total ?? entry.grandTotal),
  };
}

function parseCsvFields(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

export async function verifyAllTrips(): Promise<TripManifest> {
  const manifest = await loadManifest();
  const dir = ensureTripsDirectory();
  let changed = false;

  const trips = await Promise.all(
    manifest.trips.map(async (entry) => {
      const file = new File(dir, entry.filename);
      if (!file.exists) {
        changed = true;
        return { ...entry, status: 'missing' as const };
      }
      const content = await file.text();
      const valid = await verify(content, entry.sha256);
      const status = valid ? ('valid' as const) : ('corrupted' as const);
      if (status !== entry.status) {
        changed = true;
      }
      return { ...entry, status };
    })
  );

  const updated = { version: 1 as const, trips };
  if (changed) {
    await saveManifest(updated);
  }
  return updated;
}

export async function deleteTrip(id: string): Promise<void> {
  const manifest = await loadManifest();
  const entry = manifest.trips.find((t) => t.id === id);
  if (entry) {
    const file = new File(ensureTripsDirectory(), entry.filename);
    if (file.exists) {
      file.delete();
    }
  }
  await removeEntry(id);
}
