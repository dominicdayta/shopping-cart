import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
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
        <Ionicons name="menu" size={28} color={colors.text} />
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
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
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
    color: colors.jadeDark,
  },
  itemCount: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
});
