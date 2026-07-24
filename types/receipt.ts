import type { CartItem } from './cart';

export type CompletedTrip = {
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

export type TripStatus = 'valid' | 'corrupted' | 'missing';

export type TripManifestEntry = {
  id: string;
  filename: string;
  sha256: string;
  name: string;
  createdAt: string;
  completedAt: string;
  grandTotal: number;
  currencyCode: string;
  status: TripStatus;
};

export type TripManifest = {
  version: 1;
  trips: TripManifestEntry[];
};
