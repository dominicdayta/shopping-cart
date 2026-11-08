import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import { colors } from '../constants/colors';
import type { CartItem } from '../types/cart';
import {
  CartItemHiddenRow,
  CartItemRow,
  LEFT_ACTIONS_WIDTH,
  QUANTITY_WIDTH,
} from './CartItemRow';

type Props = {
  items: CartItem[];
  active: boolean;
  onEdit: (item: CartItem) => void;
  onDelete: (id: string) => void;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
};

export function CartPage({
  items,
  active,
  onEdit,
  onDelete,
  onIncrement,
  onDecrement,
}: Props) {
  const listRef = useRef<SwipeListView<CartItem>>(null);

  useEffect(() => {
    if (!active) {
      listRef.current?.closeAllOpenRows();
    }
  }, [active]);

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Tap + to add your first item</Text>
      </View>
    );
  }

  return (
    <SwipeListView
      ref={listRef}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <CartItemRow item={item} />}
      renderHiddenItem={({ item }) => (
        <CartItemHiddenRow
          item={item}
          onEdit={() => onEdit(item)}
          onDelete={() => onDelete(item.id)}
          onIncrement={() => onIncrement(item.id)}
          onDecrement={() => onDecrement(item.id)}
        />
      )}
      leftOpenValue={LEFT_ACTIONS_WIDTH}
      rightOpenValue={-QUANTITY_WIDTH}
      stopLeftSwipe={LEFT_ACTIONS_WIDTH}
      stopRightSwipe={-QUANTITY_WIDTH}
      disableRightSwipe={!active}
      disableLeftSwipe={!active}
      swipeToOpenPercent={20}
      swipeToClosePercent={20}
      friction={10}
      tension={40}
      useNativeDriver
      scrollEnabled={active}
      style={styles.list}
      contentContainerStyle={styles.listContent}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 96,
  },
  list: {
    backgroundColor: colors.surface,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    backgroundColor: colors.surface,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
