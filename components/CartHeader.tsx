import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';

type Props = {
  onMenuPress: () => void;
};

export function CartHeader({ onMenuPress }: Props) {
  const { summary, settings } = useCart();

  const itemLabel = summary.itemCount === 1 ? '1 item' : `${summary.itemCount} items`;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onMenuPress}
        style={styles.menuButton}
        accessibilityLabel="Open settings"
        hitSlop={8}
      >
        <Ionicons name="menu" size={28} color="#1a1a1a" />
      </Pressable>
      <View style={styles.totals}>
        <Text style={styles.total}>
          {formatCurrency(summary.grandTotal, settings.currencyCode)}
        </Text>
        <Text style={styles.itemCount}>{itemLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  menuButton: {
    padding: 4,
  },
  totals: {
    alignItems: 'flex-end',
  },
  total: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  itemCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});
