import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CURRENCIES, type CurrencyCode } from '../constants/currencies';
import { colors } from '../constants/colors';
import { useCart } from '../hooks/useCart';

const DRAWER_WIDTH = Math.min(Dimensions.get('window').width * 0.8, 320);

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function SettingsDrawer({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { settings, setCurrency } = useCart();
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const [modalVisible, setModalVisible] = useState(false);

  function handleSelect(code: CurrencyCode) {
    setCurrency(code);
    onClose();
  }

  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (modalVisible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setModalVisible(false);
        }
      });
    }
  }, [visible, slideAnim, backdropAnim, modalVisible]);

  if (!modalVisible) {
    return null;
  }

  return (
    <Modal visible={modalVisible} animationType="none" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdropAnim,
            },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View
          style={[
            styles.drawer,
            {
              width: DRAWER_WIDTH,
              paddingTop: insets.top + 16,
              paddingBottom: insets.bottom + 16,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.sectionLabel}>Currency</Text>
          <ScrollView style={styles.list}>
            {CURRENCIES.map((currency) => {
              const selected = settings.currencyCode === currency.code;
              return (
                <Pressable
                  key={currency.code}
                  style={[styles.option, selected && styles.optionSelected]}
                  onPress={() => handleSelect(currency.code)}
                >
                  <Text style={styles.optionSymbol}>{currency.symbol}</Text>
                  <View style={styles.optionText}>
                    <Text style={styles.optionLabel}>{currency.label}</Text>
                    <Text style={styles.optionCode}>{currency.code}</Text>
                  </View>
                  {selected ? <Text style={styles.checkmark}>✓</Text> : null}
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={styles.branding}>
            <Text style={styles.brandingTitle}>Shopping Cart</Text>
            <Text style={styles.brandingCredit}>
              Developed by @sulatronika (Dominic Dayta)
            </Text>
          </View>
          <Pressable style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
    color: colors.text,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  list: {
    flex: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  optionSelected: {
    backgroundColor: colors.jadeLight,
  },
  optionSymbol: {
    fontSize: 22,
    width: 36,
    textAlign: 'center',
  },
  optionText: {
    flex: 1,
    marginLeft: 8,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  optionCode: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 2,
  },
  checkmark: {
    fontSize: 18,
    color: colors.jade,
    fontWeight: '700',
  },
  branding: {
    marginTop: 20,
    marginBottom: 12,
    alignItems: 'center',
  },
  brandingTitle: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  brandingCredit: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 3,
    textAlign: 'center',
  },
  closeButton: {
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: colors.jadeLight,
    borderRadius: 8,
  },
  closeText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
});
