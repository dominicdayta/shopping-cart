const mockFileContents = new Map<string, string>();
const mockFileExists = new Set<string>();

function fileKey(...parts: string[]) {
  return parts.join('/');
}

jest.mock('expo-file-system', () => {
  class MockFile {
    uri: string;
    exists: boolean;

    constructor(...uris: Array<{ uri: string } | string>) {
      const parts = uris.map((u) => (typeof u === 'string' ? u : u.uri));
      this.uri = parts.join('/').replace(/\/+/g, '/');
      this.exists = mockFileExists.has(this.uri);
    }

    async text() {
      return mockFileContents.get(this.uri) ?? '';
    }

    create() {
      mockFileExists.add(this.uri);
      this.exists = true;
    }

    write(content: string) {
      mockFileContents.set(this.uri, content);
      mockFileExists.add(this.uri);
      this.exists = true;
    }

    delete() {
      mockFileContents.delete(this.uri);
      mockFileExists.delete(this.uri);
      this.exists = false;
    }
  }

  class MockDirectory {
    uri: string;
    exists: boolean;

    constructor(...uris: Array<{ uri: string } | string>) {
      const parts = uris.map((u) => (typeof u === 'string' ? u : u.uri));
      this.uri = parts.join('/').replace(/\/+/g, '/');
      this.exists = true;
    }

    create() {
      this.exists = true;
    }
  }

  return {
    File: MockFile,
    Directory: MockDirectory,
    Paths: {
      document: { uri: 'file:///doc' },
    },
  };
});

import {
  addEntry,
  createEmptyManifest,
  loadManifest,
  saveManifest,
} from '../../storage/tripManifest';

describe('tripManifest', () => {
  beforeEach(() => {
    mockFileContents.clear();
    mockFileExists.clear();
  });

  it('creates empty manifest', () => {
    expect(createEmptyManifest()).toEqual({ version: 1, trips: [] });
  });

  it('returns empty manifest when file missing', async () => {
    expect(await loadManifest()).toEqual({ version: 1, trips: [] });
  });

  it('saves and loads manifest', async () => {
    const manifest = {
      version: 1 as const,
      trips: [
        {
          id: 't1',
          filename: 'trip.csv',
          sha256: 'abc',
          name: '',
          createdAt: '2026-07-24T08:00:00.000Z',
          completedAt: '2026-07-24T09:00:00.000Z',
          grandTotal: 100,
          currencyCode: 'USD',
          status: 'valid' as const,
        },
      ],
    };
    await saveManifest(manifest);
    expect(await loadManifest()).toEqual(manifest);
  });

  it('prepends new entries and replaces duplicates by id', async () => {
    const first = {
      id: 't1',
      filename: 'a.csv',
      sha256: '1',
      name: '',
      createdAt: '2026-07-24T08:00:00.000Z',
      completedAt: '2026-07-24T09:00:00.000Z',
      grandTotal: 10,
      currencyCode: 'USD',
      status: 'valid' as const,
    };
    const second = { ...first, id: 't2', filename: 'b.csv', sha256: '2' };
    await addEntry(first);
    const updated = await addEntry(second);
    expect(updated.trips.map((t) => t.id)).toEqual(['t2', 't1']);
  });
});
