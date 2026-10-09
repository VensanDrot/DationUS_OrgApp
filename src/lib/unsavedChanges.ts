import { create } from "zustand";
type Entry = { dirty: boolean; busy: boolean; approved?: boolean };
type Pending = {
  action: () => void;
  busy: boolean;
  draftIds?: string[];
} | null;
export const useUnsavedStore = create<{
  entries: Record<string, Entry>;
  pending: Pending;
}>(() => ({ entries: {}, pending: null }));
export function registerDraft(id: string, dirty: boolean, busy: boolean) {
  useUnsavedStore.setState((s) => ({
    entries: { ...s.entries, [id]: { dirty, busy } },
  }));
}
export function removeDraft(id: string) {
  useUnsavedStore.setState((s) => {
    const entries = { ...s.entries };
    delete entries[id];
    return { entries };
  });
}
export function requestLeave(action: () => void, draftIds?: string[]) {
  const { entries, pending } = useUnsavedStore.getState();
  if (pending) return;
  const busy = Object.values(entries).some((e) => e.busy);
  if (
    busy ||
    Object.entries(entries).some(
      ([id, e]) =>
        (!draftIds || draftIds.includes(id)) && e.dirty && !e.approved,
    )
  ) {
    useUnsavedStore.setState({ pending: { action, busy, draftIds } });
  } else action();
}
export function cancelLeave() {
  useUnsavedStore.setState({ pending: null });
}
export function confirmLeave() {
  const { entries, pending } = useUnsavedStore.getState();
  if (!pending || Object.values(entries).some((e) => e.busy)) return;
  useUnsavedStore.setState({
    pending: null,
    entries: Object.fromEntries(
      Object.entries(entries).map(([id, entry]) => [
        id,
        !pending.draftIds || pending.draftIds.includes(id)
          ? { ...entry, approved: true }
          : entry,
      ]),
    ),
  });
  pending.action();
}
