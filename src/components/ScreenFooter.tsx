import {
  createContext,
  useContext,
  useLayoutEffect,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useWindowDimensions } from "react-native";
export const ScreenFooterContext = createContext<Dispatch<
  SetStateAction<ReactNode>
> | null>(null);
export function ScreenFooter({ children }: { children: ReactNode }) {
  const setFooter = useContext(ScreenFooterContext);
  const { width } = useWindowDimensions();
  const fixed = width < 640 && !!setFooter;
  useLayoutEffect(() => {
    if (fixed) setFooter?.(children);
  }, [children, fixed, setFooter]);
  useLayoutEffect(
    () => () => {
      setFooter?.(null);
    },
    [setFooter, fixed],
  );
  return fixed ? null : children;
}
