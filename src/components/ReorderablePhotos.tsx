import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Animated,
  PanResponder,
  Platform,
  View,
  type GestureResponderHandlers,
} from "react-native";
import { GripVertical } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { motion, useReducedMotion } from "../design/motion";
import {
  galleryDragLayout,
  galleryReorder,
  gallerySlotOffsets,
  type GalleryFrame,
} from "../lib/galleryReorder";
import { ScreenDragContext } from "./ScreenDragContext";
import { useT } from "../lib/i18n";

type Props = {
  keys: string[];
  label?: (key: string, index: number) => string;
  accessibleMoves?: boolean;
  disabled: boolean;
  readOnly?: boolean;
  onReorder: (keys: string[], expected: string[]) => Promise<void>;
  onDragging: (value: boolean) => void;
  children: (key: string, index: number, grip: ReactNode) => ReactNode;
};
type Drag = {
  key: string;
  keys: string[];
  frames: Record<string, GalleryFrame>;
  dy: number;
  scroll: number;
  pageY: number;
  next: string[];
};

export function ReorderablePhotos(props: Props) {
  const { colors } = useTheme(),
    t = useT(),
    reduce = useReducedMotion();
  const screen = useContext(ScreenDragContext);
  const current = useRef(props);
  useLayoutEffect(() => {
    current.current = props;
  });
  const frames = useRef<Record<string, GalleryFrame>>({});
  const drag = useRef<Drag | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pending = useRef(false);
  const mounted = useRef(true);
  const cancelled = useRef(false);
  const settled = useRef<(() => void) | null>(null);
  const [onSettled] = useState(() => () => {
    settled.current?.();
    settled.current = null;
  });
  const [visual, setVisual] = useState<{
    key: string;
    keys: string[];
    settling: boolean;
    offsets: Record<string, number>;
  } | null>(null);
  const stop = (releaseActions = true) => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    drag.current = null;
    screen.lock(false);
    if (releaseActions) current.current.onDragging(false);
  };
  const cancel = () => {
    cancelled.current = true;
    stop(!pending.current);
    onSettled();
    setVisual(null);
  };
  const update = () => {
    const d = drag.current;
    if (!d) return;
    const layout = galleryDragLayout(d.keys, d.frames, d.key, d.dy + d.scroll);
    if (layout) {
      d.next = layout.keys;
      setVisual({
        key: d.key,
        keys: d.keys,
        settling: false,
        offsets: layout.offsets,
      });
    }
  };
  const start = (key: string, pageY: number) => {
    if (
      current.current.disabled ||
      current.current.readOnly ||
      pending.current ||
      drag.current ||
      current.current.keys.length < 2
    )
      return false;
    const keys = [...current.current.keys];
    if (!keys.includes(key) || keys.some((k) => !frames.current[k])) return false;
    drag.current = {
      key,
      keys,
      frames: { ...frames.current },
      dy: 0,
      scroll: 0,
      pageY,
      next: keys,
    };
    screen.lock(true);
    current.current.onDragging(true);
    update();
    timer.current = setInterval(() => {
      const d = drag.current;
      if (d) {
        const moved = screen.edgeScroll(d.pageY);
        if (moved) {
          d.scroll += moved;
          update();
        }
      }
    }, 16);
    return true;
  };
  const finish = async () => {
    const d = drag.current;
    if (!d) return;
    const allowed =
      !current.current.disabled &&
      !current.current.readOnly &&
      d.keys.join("\0") === current.current.keys.join("\0");
    stop(false);
    cancelled.current = false;
    const body = allowed ? galleryReorder(d.keys, d.next) : null;
    pending.current = true;
    // Keep the measured DOM/native order until both the drop and save finish.
    // A refreshed server order must never receive offsets from the old order.
    const settle = (keys: string[]) => {
      const animation = reduce
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            settled.current = resolve;
          });
      setVisual({
        key: d.key,
        keys: d.keys,
        settling: true,
        offsets: gallerySlotOffsets(d.keys, d.frames, keys),
      });
      return animation;
    };
    try {
      await Promise.allSettled([
        settle(body?.keys ?? d.keys),
        body
          ? Promise.resolve().then(() => {
              // Release and commit are separate turns; cancellation, access or
              // workspace changes may invalidate the drop before this runs.
              if (
                !mounted.current ||
                cancelled.current ||
                current.current.disabled ||
                current.current.readOnly ||
                current.current.keys.join("\0") !== d.keys.join("\0")
              ) return;
              return current.current.onReorder(body.keys, body.expected);
            })
          : Promise.resolve(),
      ]);
      if (
        mounted.current &&
        !cancelled.current &&
        body &&
        current.current.keys.join("\0") === d.keys.join("\0")
      ) {
        // A refused/uncertain save retains the authoritative original order.
        await settle(d.keys);
      }
    } finally {
      pending.current = false;
      if (mounted.current) {
        current.current.onDragging(false);
        setVisual(null);
      }
    }
  };
  const moveAccessible = (key: string, delta: number) => {
    const keys = current.current.keys;
    const index = keys.indexOf(key);
    const nextIndex = index + delta;
    if (index < 0 || nextIndex < 0 || nextIndex >= keys.length) return;
    // Screen-reader moves share the same lock, permission checks and animated
    // commit as a touch drag. Resolve the key against current props, not a
    // position captured when an accessibility handler was first rendered.
    if (!start(key, Number.NaN)) return;
    const next = [...keys];
    [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    drag.current!.next = next;
    void finish();
  };
  const callbacks = useRef({ start, cancel, finish, update, moveAccessible });
  useLayoutEffect(() => {
    callbacks.current = { start, cancel, finish, update, moveAccessible };
  });
  const signature = props.keys.join("\0");
  useLayoutEffect(() => {
    if (
      drag.current &&
      (props.disabled || props.readOnly || signature !== drag.current.keys.join("\0"))
    )
      callbacks.current.cancel();
  }, [props.disabled, props.readOnly, signature]);
  useLayoutEffect(() => {
    if (visual && visual.keys.some((key) => !props.keys.includes(key)))
      callbacks.current.cancel();
  }, [visual, props.keys]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      onSettled();
      if (timer.current) clearInterval(timer.current);
      screen.lock(false);
      current.current.onDragging(false);
      drag.current = null;
    };
  }, [screen, onSettled]);
  const displayedKeys = visual?.keys ?? props.keys;
  const width = useRef(0);
  return (
    <View
      style={{ gap: 12 }}
      onLayout={(event) => {
        const next = event.nativeEvent.layout.width;
        if (width.current && next !== width.current) callbacks.current.cancel();
        width.current = next;
      }}
    >
      {displayedKeys.filter((key) => props.keys.includes(key)).map((key, index) => (
        <PhotoRow
          key={key}
          revision={displayedKeys.join("\0")}
          offset={visual?.offsets[key] ?? 0}
          active={visual?.key === key && !visual.settling}
          onSettled={
            visual?.settling && visual.key === key ? onSettled : undefined
          }
          reduced={reduce}
          onLayout={(frame) => {
            frames.current[key] = frame;
          }}
        >
          {props.children(
            key,
            index,
            props.readOnly ? null : (
              <DragGrip
                disabled={props.disabled || props.keys.length < 2}
                label={`${t("Drag to reorder")} — ${props.label?.(key, index) ?? `${t("Photo")} ${index + 1}`}`}
                hint={t(
                  props.accessibleMoves
                    ? "Drag up or down to reorder. Accessibility actions can also move this item."
                    : "Drag up or down to move this photo. You can also use the arrow buttons.",
                )}
                moveAccessible={
                  props.accessibleMoves
                    ? (delta) => callbacks.current.moveAccessible(key, delta)
                    : undefined
                }
                color={colors["text-muted"]}
                start={(pageY) => callbacks.current.start(key, pageY)}
                move={(dy, pageY, touches) => {
                  if (touches !== 1) {
                    callbacks.current.cancel();
                    return;
                  }
                  if (drag.current?.key === key) {
                    drag.current.dy = dy;
                    drag.current.pageY = pageY;
                    callbacks.current.update();
                  }
                }}
                finish={() => {
                  void callbacks.current.finish();
                }}
                cancel={() => callbacks.current.cancel()}
              />
            ),
          )}
        </PhotoRow>
      ))}
    </View>
  );
}
function PhotoRow({
  revision,
  onSettled,
  offset,
  active,
  reduced,
  onLayout,
  children,
}: {
  revision: string;
  onSettled?: () => void;
  offset: number;
  active: boolean;
  reduced: boolean;
  onLayout: (frame: GalleryFrame) => void;
  children: ReactNode;
}) {
  const [position, setPosition] = useState(() => ({
    revision,
    y: new Animated.Value(offset),
  }));
  // Rebase before painting a different physical order, rather than animating
  // stale drag offsets back to zero after the rows have already moved.
  if (position.revision !== revision) {
    setPosition({ revision, y: new Animated.Value(offset) });
  }
  const y = position.y;
  useLayoutEffect(() => {
    y.stopAnimation();
    if (active || reduced) {
      y.setValue(offset);
      onSettled?.();
      return;
    }
    const animation = Animated.timing(y, {
      toValue: offset,
      duration: motion.tab,
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start(({ finished }) => {
      if (finished) onSettled?.();
    });
    return () => animation.stop();
  }, [offset, active, reduced, y, onSettled]);
  return (
    <View
      onLayout={(e) => onLayout(e.nativeEvent.layout)}
      style={{ zIndex: active ? 2 : 0 }}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: y },
            { scale: active && !reduced ? 1.01 : 1 },
          ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}
function DragGrip({
  disabled,
  label,
  hint,
  moveAccessible,
  color,
  start,
  move,
  finish,
  cancel,
}: {
  disabled: boolean;
  label: string;
  hint: string;
  moveAccessible?: (delta: number) => void;
  color: string;
  start: (y: number) => void;
  move: (dy: number, y: number, touches: number) => void;
  finish: () => void;
  cancel: () => void;
}) {
  const gripRef = useRef<View>(null);
  const gesture = useRef({
    active: false,
    generation: 0,
    startY: Number.NaN,
    dy: 0,
  });
  const latest = useRef({ disabled, start, move, finish, cancel });
  useLayoutEffect(() => {
    latest.current = { disabled, start, move, finish, cancel };
  });
  const [handlers] = useState<GestureResponderHandlers>(
    // PanResponder stores these closures; refs are read only when a gesture fires.
    // eslint-disable-next-line react-hooks/refs
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !latest.current.disabled,
        onPanResponderGrant: (e) => {
          const locationY = e.nativeEvent.locationY;
          const generation = ++gesture.current.generation;
          gesture.current.active = true;
          gesture.current.startY = Number.NaN;
          gesture.current.dy = 0;
          latest.current.start(Number.NaN);
          // Touch pageY can be relative to a nested React root. Measure the grip
          // in the same window coordinates as Screen before edge scrolling.
          gripRef.current?.measureInWindow((_x, y) => {
            const g = gesture.current;
            if (!g.active || g.generation !== generation) return;
            g.startY = y + locationY;
            latest.current.move(g.dy, g.startY + g.dy, 1);
          });
        },
        onPanResponderMove: (_e, g) => {
          gesture.current.dy = g.dy;
          latest.current.move(
            g.dy,
            gesture.current.startY + g.dy,
            g.numberActiveTouches,
          );
        },
        onPanResponderRelease: () => {
          gesture.current.active = false;
          latest.current.finish();
        },
        onPanResponderTerminate: () => {
          gesture.current.active = false;
          latest.current.cancel();
        },
        onPanResponderTerminationRequest: () => false,
        onShouldBlockNativeResponder: () => true,
      }).panHandlers,
  );
  return (
    <View
      {...handlers}
      ref={gripRef}
      accessible
      accessibilityRole={moveAccessible ? "adjustable" : undefined}
      accessibilityActions={
        moveAccessible
          ? [{ name: "increment" }, { name: "decrement" }]
          : undefined
      }
      onAccessibilityAction={(e) => {
        if (!disabled && moveAccessible) {
          if (e.nativeEvent.actionName === "increment") moveAccessible(1);
          if (e.nativeEvent.actionName === "decrement") moveAccessible(-1);
        }
      }}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={{
        width: 32,
        minHeight: 48,
        alignItems: "center",
        justifyContent: "center",
        opacity: disabled ? 0.4 : 1,
      }}
    >
      <GripVertical size={20} color={color} />
    </View>
  );
}
