import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../constants/colors';
import type { CartItem } from '../types/cart';
import { formatNumberForCurrency } from '../utils/formatCurrency';
import { validateAddItemInput } from '../utils/validateAddItem';
import { useCart } from '../hooks/useCart';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, quantity: number, unitPrice: number) => void;
  editItem?: CartItem | null;
};

export function AddItemModal({ visible, onClose, onSubmit, editItem }: Props) {
  const { settings } = useCart();
  const isEditing = editItem != null;

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('0.0');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (editItem) {
        setName(editItem.name);
        setQuantity(String(editItem.quantity));
        setUnitPrice(
          formatNumberForCurrency(editItem.unitPrice, settings.currencyCode)
        );
      } else {
        setName('');
        setQuantity('1');
        setUnitPrice('0.0');
      }
      setError(null);
    }
  }, [visible, editItem, settings.currencyCode]);

  function handleSubmit() {
    const result = validateAddItemInput(name, quantity, unitPrice);
    if (!result.valid) {
      setError(result.error);
      return;
    }

    onSubmit(result.name, result.quantity, result.unitPrice);
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <Text style={styles.title}>{isEditing ? 'Edit Item' : 'Add Item'}</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Milk"
            placeholderTextColor={colors.textMuted}
            autoFocus
            returnKeyType="next"
          />

          <Text style={styles.label}>Quantity</Text>
          <TextInput
            style={styles.input}
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
            returnKeyType="next"
          />

          <Text style={styles.label}>Price per piece</Text>
          <TextInput
            style={styles.input}
            value={unitPrice}
            onChangeText={setUnitPrice}
            keyboardType="decimal-pad"
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actions}>
            <Pressable style={[styles.button, styles.cancelButton]} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.button, styles.submitButton]} onPress={handleSubmit}>
              <Text style={styles.submitText}>{isEditing ? 'Save' : 'Add'}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: colors.text,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: colors.background,
    color: colors.text,
  },
  error: {
    color: colors.danger,
    marginTop: 12,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: colors.jadeLight,
  },
  submitButton: {
    backgroundColor: colors.jade,
  },
  cancelText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  submitText: {
    color: colors.surface,
    fontWeight: '600',
    fontSize: 16,
  },
});
