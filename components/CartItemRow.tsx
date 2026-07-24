import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/colors';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';
import { calculateLineTotal } from '../utils/cartCalculations';
import { formatCurrency } from '../utils/formatCurrency';

export const ACTION_WIDTH = 72;
export const LEFT_ACTIONS_WIDTH = ACTION_WIDTH * 2;
export const COMPACT_SUMMARY_WIDTH = 100;
export const QUANTITY_WIDTH = ACTION_WIDTH * 2 + COMPACT_SUMMARY_WIDTH;

type Props = {
  item: CartItem;
};

export function CartItemRow({ item }: Props) {
  const { settings } = useCart();
  const lineTotal = calculateLineTotal(item);

  return (
    <View style={styles.row}>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.detail}>
        {item.quantity} × {formatCurrency(item.unitPrice, settings.currencyCode)}{' '}
        = {formatCurrency(lineTotal, settings.currencyCode)}
      </Text>
    </View>
  );
}

type HiddenProps = {
  item: CartItem;
  onEdit: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onDelete: () => void;
};

export function CartItemHiddenRow({
  item,
  onEdit,
  onIncrement,
  onDecrement,
  onDelete,
}: HiddenProps) {
  const { settings } = useCart();
  const lineTotal = calculateLineTotal(item);

  return (
    <View style={styles.hiddenRow}>
      <View style={styles.leftActions}>
        <Pressable
          style={[styles.actionButton, styles.editButton]}
          onPress={onEdit}
          accessibilityLabel="Edit item"
        >
          <Text style={styles.actionLabel}>Edit</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={onDelete}
          accessibilityLabel="Delete item"
        >
          <Text style={styles.actionLabel}>Delete</Text>
        </Pressable>
      </View>
      <View style={styles.quantityControls}>
        <View style={styles.compactSummary}>
          <Text style={styles.compactQuantity}>×{item.quantity}</Text>
          <Text style={styles.compactSubtotal}>
            {formatCurrency(lineTotal, settings.currencyCode)}
          </Text>
        </View>
        <Pressable
          style={[styles.actionButton, styles.decrementButton]}
          onPress={onDecrement}
          accessibilityLabel="Decrease quantity"
        >
          <Text style={styles.actionText}>−</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, styles.incrementButton]}
          onPress={onIncrement}
          accessibilityLabel="Increase quantity"
        >
          <Text style={styles.actionText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  hiddenRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  leftActions: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  editButton: {
    backgroundColor: colors.jade,
  },
  deleteButton: {
    backgroundColor: colors.danger,
  },
  quantityControls: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginLeft: 'auto',
    alignItems: 'stretch',
  },
  compactSummary: {
    width: COMPACT_SUMMARY_WIDTH,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 8,
    backgroundColor: colors.surface,
  },
  compactQuantity: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.jadeMuted,
  },
  compactSubtotal: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  decrementButton: {
    backgroundColor: colors.decrement,
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: ACTION_WIDTH,
    alignSelf: 'stretch',
  },
  incrementButton: {
    backgroundColor: colors.lime,
  },
  actionText: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '600',
  },
  actionLabel: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600',
  },
});
