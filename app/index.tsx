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
import { CartItemHiddenRow, CartItemRow, DELETE_WIDTH, QUANTITY_WIDTH } from '../components/CartItemRow';
import { FloatingAddButton } from '../components/FloatingAddButton';
import { SettingsDrawer } from '../components/SettingsDrawer';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const {
    activeCart,
    isLoading,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
  } = useCart();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const listRef = useRef<SwipeListView<CartItem>>(null);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={[styles.statusBarFill, { height: insets.top }]} />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#1976d2" />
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
              onDelete={() => removeItem(item.id)}
              onIncrement={() => incrementItem(item.id)}
              onDecrement={() => decrementItem(item.id)}
            />
          )}
          leftOpenValue={DELETE_WIDTH}
          rightOpenValue={-QUANTITY_WIDTH}
          stopLeftSwipe={DELETE_WIDTH}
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
        visible={addModalVisible}
        onClose={() => setAddModalVisible(false)}
        onSubmit={addItem}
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
    backgroundColor: '#f5f5f5',
  },
  statusBarFill: {
    backgroundColor: '#fff',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    paddingBottom: 100,
  },
  list: {
    backgroundColor: '#fff',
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
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
  },
});
