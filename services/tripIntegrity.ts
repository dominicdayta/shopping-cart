import * as Crypto from 'expo-crypto';

export async function computeSha256(content: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    content,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
}

export async function verify(
  content: string,
  expectedHash: string
): Promise<boolean> {
  const hash = await computeSha256(content);
  return hash === expectedHash;
}
