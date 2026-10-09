import { useEffect, useState } from "react";
/** Keeps expiry-dependent controls current even when the screen is otherwise idle. */
export function useNow(intervalMs = 15000) {
  const interval = Math.max(
    1000,
    Number.isFinite(intervalMs) ? intervalMs : 15000,
  );
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}
