import * as Sharing from 'expo-sharing';

export async function shareTripCsv(filepath: string): Promise<void> {
  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error('Sharing is not available on this device');
  }
  await Sharing.shareAsync(filepath, {
    mimeType: 'text/csv',
    dialogTitle: 'Export trip',
  });
}
