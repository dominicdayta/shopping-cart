import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SwipeListView } from 'react-native-swipe-list-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddItemModal } from '../components/AddItemModal';
import { CartHeader } from '../components/CartHeader';
import {
  CartItemHiddenRow,
  CartItemRow,
  LEFT_ACTIONS_WIDTH,
  QUANTITY_WIDTH,
} from '../components/CartItemRow';
import { FloatingAddButton } from '../components/FloatingAddButton';
import { SettingsDrawer } from '../components/SettingsDrawer';
import { colors } from '../constants/colors';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const {
    activeCart,
    isLoading,
    addItem,
    updateItem,
    incrementItem,
    decrementItem,
    removeItem,
  } = useCart();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const listRef = useRef<SwipeListView<CartItem>>(null);

  const itemModalVisible = addModalVisible || editingItem !== null;

  function handleCloseItemModal() {
    setAddModalVisible(false);
    setEditingItem(null);
  }

  function handleOpenEdit(item: CartItem) {
    listRef.current?.closeAllOpenRows();
    setAddModalVisible(false);
    setEditingItem(item);
  }

  function handleItemSubmit(name: string, quantity: number, unitPrice: number) {
    if (editingItem) {
      updateItem(editingItem.id, name, quantity, unitPrice);
    } else {
      addItem(name, quantity, unitPrice);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={[styles.statusBarFill, { height: insets.top }]} />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.jade} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={[styles.statusBarFill, { height: insets.top }]} />
      <CartHeader onMenuPress={() => setSettingsVisible(true)} />

      {activeCart.items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Tap + to add your first item
          </Text>
        </View>
      ) : (
        <SwipeListView
          ref={listRef}
          data={activeCart.items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <CartItemRow item={item} />}
          renderHiddenItem={({ item }) => (
            <CartItemHiddenRow
              item={item}
              onEdit={() => handleOpenEdit(item)}
              onDelete={() => removeItem(item.id)}
              onIncrement={() => incrementItem(item.id)}
              onDecrement={() => decrementItem(item.id)}
            />
          )}
          leftOpenValue={LEFT_ACTIONS_WIDTH}
          rightOpenValue={-QUANTITY_WIDTH}
          stopLeftSwipe={LEFT_ACTIONS_WIDTH}
          stopRightSwipe={-QUANTITY_WIDTH}
          disableRightSwipe={false}
          disableLeftSwipe={false}
          swipeToOpenPercent={20}
          swipeToClosePercent={20}
          friction={10}
          tension={40}
          useNativeDriver
          style={styles.list}
          contentContainerStyle={styles.listContent}
        />
      )}

      <FloatingAddButton onPress={() => setAddModalVisible(true)} />

      <AddItemModal
        visible={itemModalVisible}
        onClose={handleCloseItemModal}
        onSubmit={handleItemSubmit}
        editItem={editingItem}
      />

      <SettingsDrawer
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statusBarFill: {
    backgroundColor: colors.surface,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 100,
  },
  list: {
    backgroundColor: colors.surface,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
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
