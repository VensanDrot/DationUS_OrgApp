import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { Animated, Easing, Platform, type ViewStyle } from "react-native";
import { useReducedMotion, motion } from "../design/motion";

export function TabPanel({
  children,
  value,
  style,
}: PropsWithChildren<{ value: string; style?: ViewStyle }>) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState({ value, children });
  const latest = useRef({ value, children });
  const [progress] = useState(() => new Animated.Value(1));
  useLayoutEffect(() => {
    latest.current = { value, children };
  }, [value, children]);
  if (
    (shown.value === value && shown.children !== children) ||
    (reduced && shown.value !== value)
  )
    setShown({ value, children });
  useEffect(() => {
    progress.stopAnimation();
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const exiting = shown.value !== value;
    const animation = Animated.timing(progress, {
      toValue: exiting ? 2 : 1,
      duration: motion.tab,
      easing: Easing.bezier(0, 0, 0.58, 1),
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start(({ finished }) => {
      if (finished && exiting) {
        progress.setValue(0);
        setShown(latest.current);
      }
    });
    return () => animation.stop();
  }, [value, shown.value, reduced, progress]);
  return (
    <Animated.View
      pointerEvents={!reduced && shown.value !== value ? "none" : "auto"}
      accessibilityElementsHidden={!reduced && shown.value !== value}
      importantForAccessibility={
        !reduced && shown.value !== value ? "no-hide-descendants" : "auto"
      }
      style={{
        ...style,
        opacity: progress.interpolate({
          inputRange: [0, 1, 2],
          outputRange: [0, 1, 0],
        }),
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1, 2],
              outputRange: [6, 0, -4],
            }),
          },
        ],
      }}
    >
      {reduced || shown.value === value ? children : shown.children}
    </Animated.View>
  );
}
