import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';
import { calculateLineTotal } from '../utils/cartCalculations';
import { formatCurrency } from '../utils/formatCurrency';

export const ACTION_WIDTH = 72;
export const DELETE_WIDTH = ACTION_WIDTH;
export const QUANTITY_WIDTH = ACTION_WIDTH * 2;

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
  onIncrement: () => void;
  onDecrement: () => void;
  onDelete: () => void;
};

export function CartItemHiddenRow({
  onIncrement,
  onDecrement,
  onDelete,
}: HiddenProps) {
  return (
    <View style={styles.hiddenRow}>
      <Pressable
        style={[styles.actionButton, styles.deleteButton]}
        onPress={onDelete}
        accessibilityLabel="Delete item"
      >
        <Text style={styles.actionText}>Delete</Text>
      </Pressable>
      <View style={styles.quantityControls}>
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
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#eee',
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  detail: {
    fontSize: 14,
    color: '#666',
  },
  hiddenRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  deleteButton: {
    backgroundColor: '#e53935',
  },
  quantityControls: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    marginLeft: 'auto',
  },
  decrementButton: {
    backgroundColor: '#757575',
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: ACTION_WIDTH,
    alignSelf: 'stretch',
  },
  incrementButton: {
    backgroundColor: '#43a047',
  },
  actionText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
});
