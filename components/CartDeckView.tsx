import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector, Pressable } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import type { ActiveCart } from '../types/cart';
import type { AppSettings } from '../types/settings';
import { calculateCartSummary, calculateLineTotal } from '../utils/cartCalculations';
import { displayCartName } from '../utils/cartDeck';
import { formatCurrency } from '../utils/formatCurrency';

export const DOCK_BAR_HEIGHT = 72;

const SPRING = { damping: 24, stiffness: 260, mass: 0.75 };

type Props = {
  carts: ActiveCart[];
  activeCartId: string;
  settings: AppSettings;
  header: ReactNode;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onClose: (id: string) => void;
  onRename: (id: string) => void;
  onInteractionLocked: (locked: boolean) => void;
  renderPage: (cart: ActiveCart, active: boolean) => ReactNode;
};

function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

function PagerPage({
  index,
  position,
  width,
  interactive,
  children,
}: {
  index: number;
  position: SharedValue<number>;
  width: SharedValue<number>;
  interactive: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const pageWidth = width.value;
    return {
      width: pageWidth,
      transform: [{ translateX: (index - position.value) * pageWidth }],
    };
  }, [index]);

  return (
    <Animated.View
      style={[styles.page, style]}
      pointerEvents={interactive ? 'auto' : 'none'}
    >
      {children}
    </Animated.View>
  );
}

function CartPreviewCard({
  cart,
  index,
  settings,
  onFocus,
  onClose,
  onRename,
}: {
  cart: ActiveCart;
  index: number;
  settings: AppSettings;
  onFocus: () => void;
  onClose: () => void;
  onRename: () => void;
}) {
  const summary = calculateCartSummary(cart.items, settings);
  const preview = cart.items.slice(0, 5);

  return (
    <View style={styles.preview}>
      <Pressable
        style={styles.previewClose}
        onPress={onClose}
        accessibilityLabel={`Close ${displayCartName(cart.name, index)}`}
      >
        <Ionicons name="close" size={16} color={colors.surface} />
      </Pressable>
      <Pressable onPress={onRename} accessibilityLabel={`Rename ${displayCartName(cart.name, index)}`}>
        <Text style={styles.previewName} numberOfLines={1}>
          {displayCartName(cart.name, index)}
        </Text>
      </Pressable>
      <Text style={styles.previewTotal}>
        {formatCurrency(summary.grandTotal, settings.currencyCode)}
      </Text>
      <Pressable style={styles.previewBody} onPress={onFocus}>
        {preview.length === 0 ? (
          <Text style={styles.previewEmpty}>Nothing in this cart yet</Text>
        ) : (
          preview.map((item) => (
            <Text key={item.id} style={styles.previewItem} numberOfLines={1}>
              {item.name}
              {'  '}
              <Text style={styles.previewItemMeta}>
                ×{item.quantity}{'  '}
                {formatCurrency(calculateLineTotal(item), settings.currencyCode)}
              </Text>
            </Text>
          ))
        )}
        {cart.items.length > preview.length ? (
          <Text style={styles.previewMore}>+{cart.items.length - preview.length} more</Text>
        ) : null}
      </Pressable>
    </View>
  );
}

export function CartDeckView({
  carts,
  activeCartId,
  settings,
  header,
  onSelect,
  onAdd,
  onClose,
  onRename,
  onInteractionLocked,
  renderPage,
}: Props) {
  const insets = useSafeAreaInsets();
  const activeIndex = Math.max(
    0,
    carts.findIndex((cart) => cart.id === activeCartId)
  );
  const activeCart = carts[activeIndex] ?? carts[0];

  const [carouselOpen, setCarouselOpen] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const position = useSharedValue(activeIndex);
  const overview = useSharedValue(0);
  const widthSV = useSharedValue(0);
  const strideSV = useSharedValue(1);
  const sidePadSV = useSharedValue(0);
  const headerHeight = useSharedValue(88);
  const cartCount = useSharedValue(carts.length);
  const startPosition = useSharedValue(0);
  const gestureMode = useSharedValue(0);
  const locked = useSharedValue(false);

  const cartsRef = useRef(carts);
  const activeIdRef = useRef(activeCartId);
  const positionOwner = useRef<'gesture' | 'react'>('react');
  cartsRef.current = carts;
  activeIdRef.current = activeCartId;

  const commitIndex = useCallback(
    (index: number) => {
      const cart = cartsRef.current[index];
      if (!cart || cart.id === activeIdRef.current) {
        return;
      }
      positionOwner.current = 'gesture';
      onSelect(cart.id);
    },
    [onSelect]
  );

  const setLocked = useCallback(
    (next: boolean) => {
      onInteractionLocked(next);
    },
    [onInteractionLocked]
  );

  useEffect(() => {
    cartCount.value = carts.length;
  }, [carts.length, cartCount]);

  useEffect(() => {
    if (positionOwner.current === 'gesture') {
      positionOwner.current = 'react';
      return;
    }
    if (Math.abs(position.value - activeIndex) > 0.01) {
      position.value = withSpring(activeIndex, SPRING);
    }
  }, [activeIndex, position]);

  const focusIndex = useCallback(
    (index: number) => {
      const cart = cartsRef.current[index];
      if (!cart) {
        return;
      }
      position.value = withSpring(index, SPRING);
      if (cart.id !== activeIdRef.current) {
        positionOwner.current = 'gesture';
        onSelect(cart.id);
      }
      locked.value = false;
      setCarouselOpen(false);
      onInteractionLocked(false);
      overview.value = withSpring(0, SPRING);
    },
    [locked, onInteractionLocked, onSelect, overview, position]
  );

  const dockPan = Gesture.Pan()
    .enabled(!carouselOpen)
    .activateAfterLongPress(260)
    .onBegin(() => {
      cancelAnimation(position);
      cancelAnimation(overview);
      startPosition.value = position.value;
      gestureMode.value = 0;
    })
    .onUpdate((event) => {
      if (gestureMode.value === 0) {
        if (Math.abs(event.translationX) < 10 && Math.abs(event.translationY) < 10) {
          return;
        }
        const vertical =
          event.translationY < -8 &&
          Math.abs(event.translationY) > Math.abs(event.translationX);
        gestureMode.value = vertical ? 1 : 2;
        if (vertical && !locked.value) {
          locked.value = true;
          runOnJS(setLocked)(true);
        }
      }

      if (gestureMode.value === 1) {
        overview.value = clamp(-event.translationY / 170, 0, 1);
        return;
      }

      const pageWidth = Math.max(widthSV.value, 1);
      let next = startPosition.value - event.translationX / pageWidth;
      const max = Math.max(cartCount.value - 1, 0);
      if (next < 0) {
        next *= 0.32;
      } else if (next > max) {
        next = max + (next - max) * 0.32;
      }
      position.value = next;
    })
    .onEnd((event) => {
      if (gestureMode.value === 1) {
        const open = overview.value > 0.34 || event.velocityY < -900;
        overview.value = withSpring(open ? 1 : 0, SPRING);
        if (open) {
          locked.value = true;
          runOnJS(setCarouselOpen)(true);
          runOnJS(setLocked)(true);
        } else {
          locked.value = false;
          runOnJS(setCarouselOpen)(false);
          runOnJS(setLocked)(false);
        }
        gestureMode.value = 0;
        return;
      }

      const max = Math.max(cartCount.value - 1, 0);
      let projected = position.value;
      if (event.velocityX < -700) {
        projected += 0.45;
      } else if (event.velocityX > 700) {
        projected -= 0.45;
      }
      const target = clamp(Math.round(projected), 0, max);
      position.value = withSpring(target, SPRING, (finished) => {
        if (finished) {
          runOnJS(commitIndex)(target);
        }
      });
      gestureMode.value = 0;
    })
    .onFinalize((_event, success) => {
      if (!success && gestureMode.value !== 0) {
        overview.value = withSpring(0, SPRING);
        position.value = withSpring(startPosition.value, SPRING);
        locked.value = false;
        gestureMode.value = 0;
        runOnJS(setLocked)(false);
        runOnJS(setCarouselOpen)(false);
      }
    });

  const carouselPan = Gesture.Pan()
    .enabled(carouselOpen)
    .activeOffsetX([-14, 14])
    .onBegin(() => {
      cancelAnimation(position);
      startPosition.value = position.value;
    })
    .onUpdate((event) => {
      const stride = Math.max(strideSV.value, 1);
      let next = startPosition.value - event.translationX / stride;
      const max = Math.max(cartCount.value - 1, 0);
      if (next < 0) {
        next *= 0.32;
      } else if (next > max) {
        next = max + (next - max) * 0.32;
      }
      position.value = next;
    })
    .onEnd((event) => {
      const max = Math.max(cartCount.value - 1, 0);
      let projected = position.value;
      if (event.velocityX < -500) {
        projected += 0.45;
      } else if (event.velocityX > 500) {
        projected -= 0.45;
      }
      const target = clamp(Math.round(projected), 0, max);
      position.value = withSpring(target, SPRING, (finished) => {
        if (finished) {
          runOnJS(commitIndex)(target);
        }
      });
    });

  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(overview.value, [0, 0.4], [1, 0], Extrapolation.CLAMP),
    marginBottom: interpolate(overview.value, [0, 1], [0, -headerHeight.value]),
  }));

  const pagerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(overview.value, [0, 0.5, 0.82], [1, 0.9, 0], Extrapolation.CLAMP),
    transform: [
      {
        scale: interpolate(overview.value, [0, 0.82], [1, 0.84], Extrapolation.CLAMP),
      },
    ],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(overview.value, [0, 1], [0, 1], Extrapolation.CLAMP),
  }));

  const carouselStyle = useAnimatedStyle(() => ({
    opacity: interpolate(overview.value, [0.08, 0.65], [0, 1], Extrapolation.CLAMP),
    transform: [
      {
        translateY: interpolate(overview.value, [0, 1], [36, 0], Extrapolation.CLAMP),
      },
    ],
  }));

  const carouselRowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sidePadSV.value - position.value * strideSV.value }],
  }));

  const cardWidth = stageSize.width * 0.72;
  const cardHeight = Math.max(stageSize.height * 0.74, 0);

  return (
    <View style={styles.root}>
      <Animated.View
        style={headerStyle}
        onLayout={(event) => {
          headerHeight.value = event.nativeEvent.layout.height;
        }}
      >
        {header}
      </Animated.View>

      <View
        style={styles.stage}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          const cardWidth = width * 0.72;
          widthSV.value = width;
          strideSV.value = Math.max(cardWidth + 18, 1);
          sidePadSV.value = Math.max((width - cardWidth) / 2, 0);
          setStageSize({ width, height });
        }}
      >
        <Animated.View pointerEvents="none" style={[styles.backdrop, backdropStyle]} />
        <Animated.View
          pointerEvents={carouselOpen ? 'none' : 'auto'}
          style={[styles.pager, pagerStyle]}
        >
          {stageSize.width > 0
            ? carts.map((cart, index) => (
                <PagerPage
                  key={cart.id}
                  index={index}
                  position={position}
                  width={widthSV}
                  interactive={!carouselOpen && cart.id === activeCartId}
                >
                  {renderPage(cart, !carouselOpen && cart.id === activeCartId)}
                </PagerPage>
              ))
            : null}
        </Animated.View>

        <Animated.View
          pointerEvents={carouselOpen ? 'box-none' : 'none'}
          style={[styles.carouselLayer, carouselStyle]}
        >
          <GestureDetector gesture={carouselPan}>
            <Animated.View style={[styles.carouselRow, carouselRowStyle]}>
              {carts.map((cart, index) => (
                <View
                  key={cart.id}
                  style={{ width: cardWidth, height: cardHeight, marginRight: 18 }}
                >
                  <CartPreviewCard
                    cart={cart}
                    index={index}
                    settings={settings}
                    onFocus={() => focusIndex(index)}
                    onClose={() => onClose(cart.id)}
                    onRename={() => onRename(cart.id)}
                  />
                </View>
              ))}
            </Animated.View>
          </GestureDetector>
        </Animated.View>
      </View>

      <View style={[styles.dock, { paddingBottom: insets.bottom }]}>
        <View style={styles.dockBar}>
          <Pressable
            style={styles.sideButton}
            onPress={() => onClose(activeCart.id)}
            accessibilityLabel="Close cart"
          >
            <Ionicons name="close-circle" size={30} color={colors.danger} />
          </Pressable>
          <GestureDetector gesture={dockPan}>
            <Pressable
              style={styles.dockCenter}
              onPress={() => onRename(activeCart.id)}
              accessibilityLabel={`Rename ${displayCartName(activeCart.name, activeIndex)}`}
            >
              <Text style={styles.dockName} numberOfLines={1}>
                {displayCartName(activeCart.name, activeIndex)}
              </Text>
              <Text style={styles.dockTotal}>
                {formatCurrency(
                  calculateCartSummary(activeCart.items, settings).grandTotal,
                  settings.currencyCode
                )}
              </Text>
              {carts.length > 1 ? (
                carts.length <= 8 ? (
                  <View style={styles.dots}>
                    {carts.map((cart, index) => (
                      <View
                        key={cart.id}
                        style={[styles.dot, index === activeIndex && styles.dotActive]}
                      />
                    ))}
                  </View>
                ) : (
                  <Text style={styles.pageLabel}>
                    {activeIndex + 1} / {carts.length}
                  </Text>
                )
              ) : null}
            </Pressable>
          </GestureDetector>
          <Pressable
            style={styles.sideButton}
            onPress={onAdd}
            accessibilityLabel="New cart"
          >
            <Ionicons name="browsers-outline" size={28} color={colors.jade} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  stage: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
  },
  pager: {
    ...StyleSheet.absoluteFillObject,
  },
  page: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.surface,
  },
  carouselLayer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
  },
  carouselRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  preview: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 22,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    overflow: 'hidden',
  },
  previewClose: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  previewName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginRight: 36,
  },
  previewTotal: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '600',
    color: colors.jadeMuted,
  },
  previewBody: {
    flex: 1,
    marginTop: 14,
  },
  previewEmpty: {
    fontSize: 15,
    color: colors.textMuted,
  },
  previewItem: {
    fontSize: 15,
    color: colors.text,
    marginBottom: 8,
  },
  previewItemMeta: {
    color: colors.textMuted,
    fontSize: 13,
  },
  previewMore: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textMuted,
  },
  dock: {
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  dockBar: {
    height: DOCK_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  sideButton: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  dockName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.jadeDark,
  },
  dockTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 1,
  },
  dots: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.jade,
  },
  pageLabel: {
    marginTop: 2,
    fontSize: 11,
    color: colors.textMuted,
  },
});
