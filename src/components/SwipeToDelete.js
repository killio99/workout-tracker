import { useEffect, useRef } from 'react';
import { Alert, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Ionicons } from '@expo/vector-icons';

const BUTTON_WIDTH = 96;
const FRICTION = 2; // row moves at half the finger's speed, so it feels heavy
const FLING_VELOCITY = 1000; // finger px/s that counts as a fast swipe
// ReduceMotion.Never: these slides follow your own swipe, so they always animate
// (by default Reanimated makes them jump when the phone's Reduce Motion is on)
const SPRING = { mass: 1.5, damping: 30, stiffness: 220, reduceMotion: ReduceMotion.Never };
const SLIDE = {
  duration: 250,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.Never,
}; // same out and back

// Only one row open at a time (like iOS Mail): swiping a row closes the open one.
let openRow = null; // { id, close }

// Swipe a row right to delete it:
// - long (past 45%) or fast swipe: the row slides off, then asks to confirm
// - past 25%: springs open to a Delete button
// - otherwise: slides closed
// Every delete goes through the confirm alert; Cancel slides the row back.
export default function SwipeToDelete({ title, onDelete, enabled = true, style, children }) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0); // the row's offset
  const startX = useSharedValue(0);
  const id = useRef({}).current; // stable identity across re-renders

  const close = () => {
    x.value = withTiming(0, SLIDE);
  };

  // a swipe started here: slide any other open row closed
  const closeOthers = () => {
    if (openRow && openRow.id !== id) openRow.close();
    openRow = null;
  };

  const registerOpen = () => {
    openRow = { id, close };
  };

  const confirmDelete = () => {
    Alert.alert(
      `Delete ${title}?`,
      "This can't be undone.",
      [
        { text: 'Cancel', style: 'cancel', onPress: close },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ],
      { cancelable: true, onDismiss: close }
    );
  };

  // close if swiping gets disabled (superset selection, dragging) while open
  useEffect(() => {
    if (!enabled) close();
  }, [enabled]);

  const pan = Gesture.Pan()
    .enabled(enabled)
    .hitSlop({ left: 0, width: width * 0.5 }) // only the left half starts a swipe
    .activeOffsetX([-10, 10]) // horizontal intent...
    .failOffsetY([-10, 10]) // ...vertical movement goes to the list's scroll
    .onStart(() => {
      startX.value = x.value;
      scheduleOnRN(closeOthers);
    })
    .onUpdate((e) => {
      x.value = Math.max(0, startX.value + e.translationX / FRICTION);
    })
    .onEnd((e) => {
      const isFling = e.velocityX > FLING_VELOCITY;
      if (x.value > width * 0.45 || (isFling && x.value > 10)) {
        // slide fully off, then ask
        x.value = withTiming(width, SLIDE, (finished) => {
          if (finished) scheduleOnRN(confirmDelete);
        });
      } else if (x.value > width * 0.25 && e.velocityX > -FLING_VELOCITY) {
        x.value = withSpring(BUTTON_WIDTH, SPRING);
        scheduleOnRN(registerOpen);
      } else {
        x.value = withTiming(0, SLIDE); // swiped back or not far enough
      }
    });

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  // the Delete button slides in with the row
  const actionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.min(0, x.value - BUTTON_WIDTH) }],
  }));

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.action, actionStyle]}>
        <Pressable
          style={styles.actionButton}
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title}`}
        >
          <Ionicons name="trash-outline" size={22} color="#ffffff" />
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={pan}>
        {/* opaque row so the red never shows through (press-shrink, at rest) */}
        <Animated.View
          style={[styles.row, rowStyle]}
          // swipes are invisible to screen readers, so expose delete as an action
          accessibilityActions={[{ name: 'delete', label: `Delete ${title}` }]}
          onAccessibilityAction={(e) => e.nativeEvent.actionName === 'delete' && confirmDelete()}
        >
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#dc2626', // red fills everything the row uncovers
    overflow: 'hidden',
  },
  action: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: BUTTON_WIDTH,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    backgroundColor: '#ffffff',
  },
});
