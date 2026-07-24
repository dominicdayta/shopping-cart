import {
  exportToCsv,
  importFromCsv,
  parseCsvLine,
  parseItemRow,
} from '../../services/tripCsvExport';
import { makeCompletedTrip } from '../helpers/fixtures';

describe('tripCsvExport', () => {
  it('exports canonical CSV with metadata and sorted items', () => {
    const csv = exportToCsv(makeCompletedTrip());
    expect(csv).toContain('# shopping-cart-trip v1');
    expect(csv).toContain('# trip_id,trip-abc-123');
    expect(csv).toContain('# name,Weekly groceries');
    expect(csv).toContain('# currency,JPY');
    expect(csv).toContain('name,quantity,unit_price,line_total,added_at,last_modified_at');

    const itemLines = csv
      .split('\n')
      .filter((line) => line && !line.startsWith('#') && !line.startsWith('name,'));
    expect(itemLines[0]).toContain('Eggs');
    expect(itemLines[1]).toContain('Milk');
  });

  it('escapes commas and quotes in names', () => {
    const csv = exportToCsv(
      makeCompletedTrip({
        name: 'Trip, "special"',
        items: [
          {
            id: '1',
            name: 'Bread, "sourdough"',
            quantity: 1,
            unitPrice: 5,
            addedAt: '2026-07-24T08:00:00.000Z',
            lastModifiedAt: '2026-07-24T08:00:00.000Z',
          },
        ],
      })
    );
    expect(csv).toContain('# name,"Trip, ""special"""');
    expect(csv).toContain('"Bread, ""sourdough""",1,5,5');
  });

  it('produces stable output for identical trips', () => {
    const trip = makeCompletedTrip();
    expect(exportToCsv(trip)).toBe(exportToCsv(trip));
  });

  it('parses CSV lines with quoted fields', () => {
    expect(parseCsvLine('"a,b",2,3')).toEqual(['a,b', '2', '3']);
    expect(parseCsvLine('"say ""hi""",1')).toEqual(['say "hi"', '1']);
  });

  it('parses item rows', () => {
    const item = parseItemRow([
      'Milk',
      '2',
      '120',
      '240',
      '2026-07-24T08:15:00.000Z',
      '2026-07-24T08:15:00.000Z',
    ]);
    expect(item).toMatchObject({
      id: 'test-uuid-0001',
      name: 'Milk',
      quantity: 2,
      unitPrice: 120,
    });
  });

  it('returns null for incomplete item rows', () => {
    expect(parseItemRow(['Milk', '2'])).toBeNull();
  });

  it('throws for importFromCsv stub', () => {
    expect(() => importFromCsv('')).toThrow('CSV import is not implemented yet');
  });
});
