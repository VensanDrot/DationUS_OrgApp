import { createContext } from "react";

// A grip gesture owns scrolling until it ends. Screen can still scroll at its edges.
export type ScreenDragController = {
  lock: (value: boolean) => void;
  edgeScroll: (pageY: number) => number;
};
export const ScreenDragContext = createContext<ScreenDragController>({
  lock: () => {},
  edgeScroll: () => 0,
});
