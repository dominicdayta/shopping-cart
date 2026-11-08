import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddItemModal } from '../components/AddItemModal';
import { CartDeckView } from '../components/CartDeckView';
import { CartHeader } from '../components/CartHeader';
import { CartPage } from '../components/CartPage';
import { FloatingAddButton } from '../components/FloatingAddButton';
import { RenameCartModal } from '../components/RenameCartModal';
import { SettingsDrawer } from '../components/SettingsDrawer';
import { colors } from '../constants/colors';
import { useCart } from '../hooks/useCart';
import type { CartItem } from '../types/cart';
import { displayCartName } from '../utils/cartDeck';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const {
    activeCart,
    carts,
    settings,
    isLoading,
    addItem,
    updateItem,
    incrementItem,
    decrementItem,
    removeItem,
    addCart,
    closeCart,
    selectCart,
    renameCart,
    setFabPosition,
  } = useCart();

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<CartItem | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [renameTargetId, setRenameTargetId] = useState<string | null>(null);
  const [fabLocked, setFabLocked] = useState(false);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });

  const renameIndex =
    renameTargetId == null
      ? -1
      : carts.findIndex((cart) => cart.id === renameTargetId);
  const renameTarget = renameIndex >= 0 ? carts[renameIndex] : null;
  const itemModalVisible = addModalVisible || editingItem !== null;

  function handleCloseItemModal() {
    setAddModalVisible(false);
    setEditingItem(null);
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
    <View
      style={styles.container}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBounds((current) =>
          current.width === width && current.height === height
            ? current
            : { width, height }
        );
      }}
    >
      <View style={[styles.statusBarFill, { height: insets.top }]} />
      <CartDeckView
        carts={carts}
        activeCartId={activeCart.id}
        settings={settings}
        onSelect={selectCart}
        onAdd={addCart}
        onClose={closeCart}
        onRename={setRenameTargetId}
        onInteractionLocked={setFabLocked}
        header={
          <CartHeader onMenuPress={() => setSettingsVisible(true)} />
        }
        renderPage={(cart, active) => (
          <CartPage
            items={cart.items}
            active={active}
            onEdit={setEditingItem}
            onDelete={removeItem}
            onIncrement={incrementItem}
            onDecrement={decrementItem}
          />
        )}
      />

      {bounds.width > 0 ? (
        <FloatingAddButton
          onPress={() => setAddModalVisible(true)}
          position={settings.fabPosition}
          onPositionCommit={setFabPosition}
          hidden={fabLocked}
          bounds={bounds}
        />
      ) : null}

      <AddItemModal
        visible={itemModalVisible}
        onClose={handleCloseItemModal}
        onSubmit={handleItemSubmit}
        editItem={editingItem}
      />

      <RenameCartModal
        visible={renameTarget != null}
        initialName={
          renameTarget ? displayCartName(renameTarget.name, renameIndex) : ''
        }
        onClose={() => setRenameTargetId(null)}
        onSave={(name) => {
          if (renameTarget) {
            renameCart(renameTarget.id, name);
          }
        }}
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
});
