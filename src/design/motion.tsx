import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  type ViewStyle,
} from "react-native";
import { useFocusEffect } from "expo-router";

// Values copied from Org DashboardLayout, Sidebar, TopBar, Dialog and Button.
export const motion = {
  page: 180,
  tab: 160,
  toast: 180,
  skeleton: 1500,
  drawer: 200,
  popover: 150,
  dropdown: 150,
  dropdownExit: 120,
  dialog: 200,
  button: 200,
  pageOffset: 10,
  popoverOffset: -6,
  dialogOffset: 8,
  pressScale: 0.98,
} as const;
const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
const drawerEase = Easing.bezier(0.4, 0, 0.2, 1);
const nativeDriver = Platform.OS !== "web";
let reduced = true;
let listening = false;
let changed = false;
const listeners = new Set<() => void>();
function updateReduced(value: boolean) {
  reduced = value;
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!listening) {
    listening = true;
    AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      changed = true;
      updateReduced(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (!changed) updateReduced(value);
      })
      .catch(() => {});
  }
  return () => {
    listeners.delete(listener);
  };
}
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => reduced,
    () => true,
  );
}
export function PageMotion({
  children,
  style,
}: PropsWithChildren<{ style?: ViewStyle }>) {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));
  useFocusEffect(
    useCallback(() => {
      progress.setValue(reduce ? 1 : 0);
      const animation = Animated.timing(progress, {
        toValue: 1,
        duration: reduce ? 0 : motion.page,
        easing: easeOut,
        useNativeDriver: nativeDriver,
      });
      animation.start();
      return () => {
        animation.stop();
        // A native focus interruption can leave the route mounted. Never keep
        // its body transparent when the entrance animation is cancelled.
        progress.setValue(1);
      };
    }, [progress, reduce]),
  );
  return (
    <Animated.View
      style={[
        style,
        {
          // Keep page content visible even if UIKit interrupts native animation
          // delivery while presenting or dismissing a modal.
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [motion.pageOffset, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function useOverlayMotion(
  kind: "drawer" | "popover" | "dialog" | "dropdown",
) {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const [backdropProgress] = useState(() => new Animated.Value(0));
  const closing = useRef(false);
  const [isClosing, setClosing] = useState(false);
  const finish = useRef<null | (() => void)>(null);
  const exitComplete = useRef(false);
  const exitObservers = useRef(new Set<() => void>());
  const enter = useCallback(() => {
    closing.current = false;
    exitComplete.current = false;
    exitObservers.current.clear();
    setClosing(false);
    finish.current = null;
    progress.stopAnimation();
    backdropProgress.stopAnimation();
    progress.setValue(reduce ? 1 : 0);
    backdropProgress.setValue(reduce ? 1 : 0);
    Animated.timing(backdropProgress, {
      toValue: 1,
      duration: reduce ? 0 : kind === "dialog" ? 150 : motion[kind],
      useNativeDriver: nativeDriver,
    }).start();
    Animated.timing(progress, {
      toValue: 1,
      duration: reduce ? 0 : motion[kind],
      easing: kind === "drawer" ? drawerEase : easeOut,
      useNativeDriver: nativeDriver,
    }).start();
  }, [kind, progress, backdropProgress, reduce]);
  const exit = useCallback(
    (done: () => void, observeExistingExit = false) => {
      if (closing.current) {
        if (observeExistingExit) {
          if (exitComplete.current) done();
          else exitObservers.current.add(done);
        }
        return;
      }
      closing.current = true;
      setClosing(true);
      finish.current = done;
      progress.stopAnimation();
      backdropProgress.stopAnimation();
      Animated.timing(backdropProgress, {
        toValue: 0,
        duration: reduce
          ? 0
          : kind === "dropdown"
            ? motion.dropdownExit
            : kind === "dialog"
              ? 150
              : motion[kind],
        useNativeDriver: nativeDriver,
      }).start();
      Animated.timing(progress, {
        toValue: 0,
        duration: reduce
          ? 0
          : kind === "dropdown"
            ? motion.dropdownExit
            : motion[kind],
        easing:
          kind === "dropdown"
            ? Easing.bezier(0.4, 0, 1, 1)
            : kind === "drawer"
              ? drawerEase
              : easeOut,
        useNativeDriver: nativeDriver,
      }).start(({ finished }) => {
        if (finished) {
          const callback = finish.current;
          finish.current = null;
          exitComplete.current = true;
          const observers = [...exitObservers.current];
          exitObservers.current.clear();
          callback?.();
          observers.forEach((observer) => observer());
        }
      });
    },
    [kind, progress, backdropProgress, reduce],
  );
  useEffect(() => {
    if (reduce) {
      progress.stopAnimation();
      progress.setValue(closing.current ? 0 : 1);
      backdropProgress.stopAnimation();
      backdropProgress.setValue(closing.current ? 0 : 1);
      const callback = finish.current;
      finish.current = null;
      exitComplete.current = closing.current;
      const observers = [...exitObservers.current];
      exitObservers.current.clear();
      callback?.();
      observers.forEach((observer) => observer());
    }
  }, [reduce, progress, backdropProgress]);
  useEffect(
    () => () => {
      finish.current = null;
      exitObservers.current.clear();
      progress.stopAnimation();
      backdropProgress.stopAnimation();
    },
    [progress, backdropProgress],
  );
  return {
    progress,
    backdropProgress,
    isClosing,
    enter,
    exit,
    prepare: () => {
      progress.stopAnimation();
      progress.setValue(reduce ? 1 : 0);
      backdropProgress.stopAnimation();
      backdropProgress.setValue(reduce ? 1 : 0);
    },
  };
}
export function usePressMotion(disabled = false) {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  const move = (value: number) => {
    Animated.timing(progress, {
      toValue: value,
      duration: reduce ? 0 : motion.button,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: nativeDriver,
    }).start();
  };
  useEffect(() => {
    if (disabled || reduce) {
      progress.stopAnimation();
      progress.setValue(0);
    }
  }, [disabled, reduce, progress]);
  useEffect(() => () => progress.stopAnimation(), [progress]);
  return {
    onPressIn: () => {
      if (!disabled && !reduce) move(1);
    },
    onPressOut: () => move(0),
    style: {
      transform: [
        {
          scale: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, motion.pressScale],
          }),
        },
      ],
    },
  };
}

/** One shared sweep per loading group; paused when its screen loses focus. */
export function useShimmerMotion() {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useFocusEffect(
    useCallback(() => {
      progress.stopAnimation();
      progress.setValue(0);
      if (reduce) return;
      const animation = Animated.loop(
        Animated.timing(progress, {
          toValue: 1,
          duration: motion.skeleton,
          easing: Easing.bezier(0.42, 0, 0.58, 1),
          useNativeDriver: nativeDriver,
          isInteraction: false,
        }),
      );
      animation.start();
      return () => animation.stop();
    }, [progress, reduce]),
  );
  return { progress, reduced: reduce };
}

/** Website list/empty-state entrance; data refreshes never replay it. */
export function EnterMotion({
  children,
  duration = 220,
  delay = 0,
  offset = 8,
  scale = 1,
  style,
}: PropsWithChildren<{
  duration?: number;
  delay?: number;
  offset?: number;
  scale?: number;
  style?: ViewStyle;
}>) {
  const reduce = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(1));
  const played = useRef(false);
  useEffect(() => {
    if (reduce) {
      progress.stopAnimation();
      progress.setValue(1);
      played.current = true;
      return;
    }
    if (played.current) return;
    played.current = true;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing: easeOut,
      useNativeDriver: nativeDriver,
      isInteraction: false,
    });
    animation.start();
    return () => {
      animation.stop();
      progress.setValue(1);
    };
  }, [progress, reduce, duration, delay]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [offset, 0],
              }),
            },
            {
              scale: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [scale, 1],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
