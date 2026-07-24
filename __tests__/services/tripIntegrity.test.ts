import { computeSha256, verify } from '../../services/tripIntegrity';

describe('tripIntegrity', () => {
  it('computes deterministic SHA-256 hex string', async () => {
    const hash = await computeSha256('hello');
    expect(hash).toHaveLength(64);
    expect(await computeSha256('hello')).toBe(hash);
  });

  it('verifies matching content', async () => {
    const content = 'trip data';
    const hash = await computeSha256(content);
    expect(await verify(content, hash)).toBe(true);
  });

  it('rejects tampered content', async () => {
    const hash = await computeSha256('original');
    expect(await verify('tampered', hash)).toBe(false);
  });
});
