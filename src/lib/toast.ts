import { create } from "zustand";

type Notice = {
  id: number;
  message: string;
  organizationId: string;
  expiresAt: number;
};
let nextId = 0;
export const useToast = create<{
  notice: Notice | null;
  dismiss: (id?: number) => void;
}>((set) => ({
  notice: null,
  dismiss: (id) =>
    set((state) => (!id || state.notice?.id === id ? { notice: null } : state)),
}));

// Only call after a confirmed server write, never for optimistic or uncertain outcomes.
// No record names or other personal data belong in these short messages.
export function showSuccess(message: string, organizationId: string) {
  useToast.setState({
    notice: {
      id: ++nextId,
      message,
      organizationId,
      expiresAt: Date.now() + 5000,
    },
  });
}
