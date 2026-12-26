import { useEffect } from 'react';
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
const DIVIDER = 'rgba(0,0,0,0.2)'; // line on the row's edge, between it and the action
const DIVIDER_WIDTH = 3;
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
let openRow = null; // the open row's x (shared values keep their identity)

// Swipe a row right to delete it (only starts on the left half):
// - long (past 45%) or fast swipe: the row slides off, then deletes
// - past 25%: springs open to a Delete button
// - otherwise: slides closed
// With confirm (default) deletes ask first and Cancel slides the row back;
// confirm={false} deletes straight away (e.g. exercises inside a workout).
//
// Optional swipe left (pass onSwipeLeft, e.g. ungroup a superset): starts anywhere,
// pull past ~85% of the button width and let go; the row slides back and it runs. No confirm.
export default function SwipeToDelete({
  title,
  message, // optional body text for the confirm alert
  onDelete,
  confirm = true,
  onSwipeLeft,
  swipeLeftLabel = 'Ungroup',
  swipeLeftIcon = 'unlink-outline',
  enabled = true,
  style,
  children,
}) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0); // the row's offset
  const canSwipeRight = useSharedValue(true); // false when the swipe started on the right half
  const hasLeftAction = !!onSwipeLeft;

  const close = () => {
    x.value = withTiming(0, SLIDE);
  };

  // a swipe started here: slide any other open row closed
  const closeOthers = () => {
    if (openRow && openRow !== x) openRow.value = withTiming(0, SLIDE);
    openRow = null;
  };

  const registerOpen = () => {
    openRow = x;
  };

  const confirmDelete = () => {
    if (!confirm) {
      onDelete();
      return;
    }

    Alert.alert(
      `Delete ${title}?`,
      message,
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
    .activeOffsetX([-10, 10]) // horizontal intent...
    .failOffsetY([-10, 10]) // ...vertical movement goes to the list's scroll
    .onStart((e) => {
      canSwipeRight.value = x.value > 0 || e.x < width * 0.5;
      scheduleOnRN(closeOthers);
    })
    .onChange((e) => {
      const min = hasLeftAction ? -BUTTON_WIDTH : 0;
      const max = canSwipeRight.value ? width : 0;
      // add this frame's movement, kept within the allowed directions
      x.value = Math.min(max, Math.max(min, x.value + e.changeX / FRICTION));
    })
    .onEnd((e) => {
      const isFling = e.velocityX > FLING_VELOCITY;
      if (x.value < 0) {
        // left swipe: far enough or a fast flick runs the action; always slides back
        const triggered = x.value < -BUTTON_WIDTH * 0.85 || e.velocityX < -FLING_VELOCITY;
        x.value = withTiming(0, SLIDE);
        if (triggered && hasLeftAction) scheduleOnRN(onSwipeLeft);
      } else if (x.value > width * 0.45 || (isFling && x.value > 10)) {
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

  // without a left action only the left half starts a swipe; with one the whole row does,
  // but a delete (right) swipe still has to start on the left half (checked in onStart)
  if (!hasLeftAction) pan.hitSlop({ left: 0, width: width * 0.5 });

  // red layer waits just past the left edge (clipped) and follows the row's left edge,
  // so it fills exactly what the row uncovers and never shows at rest
  const rightUnderlayStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.min(0, x.value - width) }],
  }));

  // gray Ungroup panel waits just past the right edge (clipped) and slides in with the row;
  // kept off-screen rather than opacity 0, which drew seams on iOS
  const leftActionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: Math.max(0, BUTTON_WIDTH + x.value) }],
  }));

  const accessibilityActions = [
    { name: 'delete', label: `Delete ${title}` },
    ...(hasLeftAction ? [{ name: 'swipeLeft', label: swipeLeftLabel }] : []),
  ];

  const handleAccessibilityAction = (e) => {
    if (e.nativeEvent.actionName === 'delete') confirmDelete();
    if (e.nativeEvent.actionName === 'swipeLeft') onSwipeLeft?.();
  };

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[styles.deleteUnderlay, { width }, rightUnderlayStyle]}
        pointerEvents="none"
      />
      {hasLeftAction ? (
        <Animated.View style={[styles.leftAction, leftActionStyle]} pointerEvents="none">
          <View style={styles.leftActionContent}>
            <Ionicons name={swipeLeftIcon} size={18} color="#ffffff" />
            <Text style={styles.actionText}>{swipeLeftLabel}</Text>
          </View>
        </Animated.View>
      ) : null}

      <Animated.View style={[styles.action, actionStyle]}>
        <Pressable
          style={styles.actionButton}
          onPress={confirmDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title}`}
        >
          <Ionicons name="trash-outline" size={18} color="#ffffff" />
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={pan}>
        {/* opaque row so the red never shows through (press-shrink, at rest) */}
        <Animated.View
          style={[styles.row, rowStyle]}
          // swipes are invisible to screen readers, so expose them as actions
          accessibilityActions={accessibilityActions}
          onAccessibilityAction={handleAccessibilityAction}
        >
          {/* lines just outside the row's edges: move with it, hidden (clipped) at rest */}
          <View style={[styles.divider, styles.dividerLeft]} pointerEvents="none" />
          {hasLeftAction ? (
            <View style={[styles.divider, styles.dividerRight]} pointerEvents="none" />
          ) : null}
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  deleteUnderlay: {
    position: 'absolute', // width set inline to the screen width, so its right edge = x
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#dc2626', // red fills everything the row uncovers
  },
  action: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: BUTTON_WIDTH,
  },
  leftAction: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: BUTTON_WIDTH, // the row can only be pulled left this far
    backgroundColor: '#6b7280', // gray: ungrouping isn't destructive
  },
  leftActionContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  actionText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  row: {
    backgroundColor: '#ffffff',
  },
  divider: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: DIVIDER_WIDTH,
    backgroundColor: DIVIDER,
  },
  dividerLeft: {
    left: -DIVIDER_WIDTH,
  },
  dividerRight: {
    right: -DIVIDER_WIDTH,
  },
});
