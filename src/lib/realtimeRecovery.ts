import type { Socket } from "socket.io-client";

/** Server disconnects stop Socket.IO's own reconnect loop. Retry a fresh
 * handshake, then continue only for an explicitly temporary server failure.
 * Authorization remains server-side; an unauthorized handshake stops retries. */
export function recoverRealtime(socket: Socket) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let disposed = false;
  const cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const schedule = () => {
    if (disposed || timer !== undefined) return;
    const delay = Math.min(30_000, 500 * 2 ** Math.min(attempt++, 6));
    timer = setTimeout(() => {
      timer = undefined;
      if (!disposed) socket.connect();
    }, delay);
  };
  const connected = () => { cancel(); attempt = 0; };
  const disconnected = (reason: string) => {
    if (reason === "io server disconnect") schedule();
  };
  const failed = (error: Error & { data?: { code?: string } }) => {
    if (!socket.active && error.data?.code === "REALTIME_UNAVAILABLE") schedule();
    else cancel(); // Network failures use Socket.IO's own active retry loop.
  };
  socket.on("connect", connected);
  socket.on("disconnect", disconnected);
  socket.on("connect_error", failed);
  return () => {
    disposed = true;
    cancel();
    socket.off("connect", connected);
    socket.off("disconnect", disconnected);
    socket.off("connect_error", failed);
  };
}
