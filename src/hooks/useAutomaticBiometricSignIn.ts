import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { useIsFocused } from "expo-router/react-navigation";
import { takeAutomaticBiometricSignIn, useSession } from "../lib/session";

/** Only the visible login screen may start a prompt; OS prompt activation events never rearm it. */
export function useAutomaticBiometricSignIn(unlock: () => Promise<void>, interrupted: boolean) {
  const focused = useIsFocused();
  const ready = useSession(s => s.ready);
  const pending = useSession(s => s.biometricAutoPrompt);
  const [appState, setAppState] = useState(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener("change", setAppState);
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!focused || appState !== "active" || !ready || !pending) return;
    // Typing/password login wins over a delayed restore. Consume the opportunity
    // so clearing a field later cannot unexpectedly bring up an OS prompt.
    if (takeAutomaticBiometricSignIn() && !interrupted) void unlock();
  }, [focused, appState, ready, pending, interrupted, unlock]);
}
