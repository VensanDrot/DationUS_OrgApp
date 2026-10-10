import { AppState, Platform } from "react-native";
import { focusManager } from "@tanstack/react-query";

// React Query's browser focus listener does not receive native app-state events.
export function bindNativeQueryFocus() {
  if (Platform.OS === "web") return;
  if (AppState.currentState != null)
    focusManager.setFocused(AppState.currentState === "active");
  const subscription = AppState.addEventListener("change", (state) => {
    focusManager.setFocused(state === "active");
  });
  return () => {
    subscription.remove();
    focusManager.setFocused(undefined);
  };
}
