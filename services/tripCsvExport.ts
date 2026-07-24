import * as Crypto from 'expo-crypto';
import type { CartItem } from '../types/cart';
import type { CompletedTrip } from '../types/receipt';

function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatCanonicalNumber(value: number, currencyCode: string): string {
  if (currencyCode === 'JPY') {
    return String(Math.round(value));
  }
  const str = value.toFixed(2);
  return str.replace(/\.?0+$/, '') || '0';
}

export function exportToCsv(trip: CompletedTrip): string {
  const lines: string[] = [
    '# shopping-cart-trip v1',
    `# trip_id,${escapeCsvField(trip.id)}`,
    `# name,${escapeCsvField(trip.name)}`,
    `# description,${escapeCsvField(trip.description)}`,
    `# created_at,${trip.createdAt}`,
    `# completed_at,${trip.completedAt}`,
    `# currency,${trip.currencyCode}`,
    `# subtotal,${formatCanonicalNumber(trip.subtotal, trip.currencyCode)}`,
    `# tax,${formatCanonicalNumber(trip.taxAmount, trip.currencyCode)}`,
    `# tip,${formatCanonicalNumber(trip.tipAmount, trip.currencyCode)}`,
    `# grand_total,${formatCanonicalNumber(trip.grandTotal, trip.currencyCode)}`,
    'name,quantity,unit_price,line_total,added_at,last_modified_at',
  ];

  const sortedItems = [...trip.items].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  );

  for (const item of sortedItems) {
    const lineTotal = item.quantity * item.unitPrice;
    lines.push(
      [
        escapeCsvField(item.name),
        String(item.quantity),
        formatCanonicalNumber(item.unitPrice, trip.currencyCode),
        formatCanonicalNumber(lineTotal, trip.currencyCode),
        item.addedAt,
        item.lastModifiedAt,
      ].join(',')
    );
  }

  return lines.join('\n');
}

export function parseCsvLine(line: string): string[] {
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

export function importFromCsv(_content: string): CompletedTrip {
  throw new Error('CSV import is not implemented yet');
}

export function parseItemRow(fields: string[]): CartItem | null {
  if (fields.length < 6) {
    return null;
  }
  const [name, quantity, unitPrice, , addedAt, lastModifiedAt] = fields;
  return {
    id: Crypto.randomUUID(),
    name,
    quantity: Number(quantity),
    unitPrice: Number(unitPrice),
    addedAt,
    lastModifiedAt,
  };
}
