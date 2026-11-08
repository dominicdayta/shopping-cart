import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/colors';
import type { FabPosition } from '../types/settings';
import { DOCK_BAR_HEIGHT } from './CartDeckView';

const SIZE = 60;
const MARGIN = 8;

type Bounds = {
  width: number;
  height: number;
};

type Props = {
  onPress: () => void;
  position: FabPosition | null;
  onPositionCommit: (position: FabPosition) => void;
  hidden: boolean;
  bounds: Bounds;
};

function clamp(value: number, min: number, max: number): number {
  'worklet';
  return Math.min(max, Math.max(min, value));
}

function limits(bounds: Bounds, topInset: number, bottomInset: number) {
  return {
    minX: MARGIN,
    maxX: Math.max(MARGIN, bounds.width - SIZE - MARGIN),
    minY: topInset + MARGIN,
    maxY: Math.max(
      topInset + MARGIN,
      bounds.height - bottomInset - DOCK_BAR_HEIGHT - SIZE - MARGIN
    ),
  };
}

function clampPosition(
  position: FabPosition,
  bounds: Bounds,
  topInset: number,
  bottomInset: number
): FabPosition {
  const box = limits(bounds, topInset, bottomInset);
  return {
    x: Math.min(box.maxX, Math.max(box.minX, position.x)),
    y: Math.min(box.maxY, Math.max(box.minY, position.y)),
  };
}

function defaultPosition(bounds: Bounds, topInset: number, bottomInset: number): FabPosition {
  return clampPosition(
    {
      x: bounds.width - SIZE - 24,
      y: bounds.height - bottomInset - DOCK_BAR_HEIGHT - SIZE - 16,
    },
    bounds,
    topInset,
    bottomInset
  );
}

export function FloatingAddButton({
  onPress,
  position,
  onPositionCommit,
  hidden,
  bounds,
}: Props) {
  const insets = useSafeAreaInsets();
  const stored = position && Number.isFinite(position.x) && Number.isFinite(position.y)
    ? clampPosition(position, bounds, insets.top, insets.bottom)
    : defaultPosition(bounds, insets.top, insets.bottom);
  const x = useSharedValue(stored.x);
  const y = useSharedValue(stored.y);
  const startX = useSharedValue(stored.x);
  const startY = useSharedValue(stored.y);
  const minX = useSharedValue(MARGIN);
  const maxX = useSharedValue(stored.x);
  const minY = useSharedValue(insets.top + MARGIN);
  const maxY = useSharedValue(stored.y);

  useEffect(() => {
    const box = limits(bounds, insets.top, insets.bottom);
    minX.value = box.minX;
    maxX.value = box.maxX;
    minY.value = box.minY;
    maxY.value = box.maxY;
    const next = position && Number.isFinite(position.x) && Number.isFinite(position.y)
      ? clampPosition(position, bounds, insets.top, insets.bottom)
      : defaultPosition(bounds, insets.top, insets.bottom);
    x.value = next.x;
    y.value = next.y;
    if (
      position &&
      Number.isFinite(position.x) &&
      Number.isFinite(position.y) &&
      (next.x !== position.x || next.y !== position.y)
    ) {
      onPositionCommit(next);
    }
  }, [
    bounds,
    insets.top,
    insets.bottom,
    position,
    onPositionCommit,
    x,
    y,
    minX,
    maxX,
    minY,
    maxY,
  ]);

  const pan = Gesture.Pan()
    .enabled(!hidden)
    .minDistance(10)
    .onBegin(() => {
      startX.value = x.value;
      startY.value = y.value;
    })
    .onUpdate((event) => {
      x.value = clamp(startX.value + event.translationX, minX.value, maxX.value);
      y.value = clamp(startY.value + event.translationY, minY.value, maxY.value);
    })
    .onEnd(() => {
      runOnJS(onPositionCommit)({ x: x.value, y: y.value });
    });

  const tap = Gesture.Tap()
    .enabled(!hidden)
    .maxDistance(10)
    .onEnd(() => {
      runOnJS(onPress)();
    });

  const gesture = Gesture.Exclusive(tap, pan);

  const animStyle = useAnimatedStyle(() => ({
    opacity: hidden ? 0 : 1,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }), [hidden]);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.fab, animStyle]}
        pointerEvents={hidden ? 'none' : 'auto'}
        accessibilityLabel="Add item"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={32} color="#fff" />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    backgroundColor: colors.lime,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
