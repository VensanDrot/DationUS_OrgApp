import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { Pagination } from "./ListControls";
import { LoadingState } from "./LoadingState";
import { ChevronDown, Check } from "lucide-react-native";
import { useOverlayMotion, motion } from "../design/motion";
import { useState } from "react";
import {
  Modal,
  Keyboard,
  FlatList,
  View,
  Animated,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Label, Button, Muted } from "./ui";
import { Field } from "./Field";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { errorText } from "../lib/session";
export type ChoiceItem = { id: string; label: string; detail?: string };
type Props = {
  label: string;
  required?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  value: ChoiceItem | null;
  onChange: (value: ChoiceItem) => void;
  load: (
    search: string,
    page: number,
  ) => Promise<{ items: ChoiceItem[]; has_more: boolean }>;
  queryKey: unknown[];
  disabled?: boolean;
  minSearchLength?: number;
  searchable?: boolean;
};
export function Choice(props: Props) {
  const [open, setOpen] = useState(false);
  const overlay = useOverlayMotion("dialog");
  const { colors } = useTheme();
  const t = useT();
  const { height } = useWindowDimensions();
  const dismiss = (after?: () => void) =>
    overlay.exit(() => {
      setOpen(false);
      after?.();
    });
  const close = () => dismiss();
  return (
    <View style={{ gap: 8 }}>
      <Label style={{ color: colors["text-muted"] }}>{props.label}{props.required ? <Label style={{color:colors.danger}}> *</Label> : null}</Label>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={props.required ? `${props.label} *` : props.label}
        accessibilityValue={{text: props.value?.label ?? props.placeholder ?? props.label}}
        accessibilityState={{ expanded: open, disabled: props.disabled }}
        disabled={props.disabled}
        onPress={() => {
          overlay.prepare();
          setOpen(true);
        }}
        style={{
          minHeight: 44,
          borderWidth: 1,
          borderColor: open ? colors.brand : colors.border,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: colors.surface,
          opacity: props.disabled ? 0.5 : 1,
        }}
      >
        <Label
          style={{
            flex: 1,
            minWidth: 0,
            color: props.value ? colors.text : colors["text-subtle"],
          }}
        >
          {props.value?.label ?? props.placeholder ?? props.label}
        </Label>
        <ChevronDown size={18} color={colors["text-subtle"]} />
      </Pressable>
      <Modal
      supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]}
        visible={open}
        transparent
        animationType="none"
        onShow={overlay.enter}
        onRequestClose={close}
      >
        <View pointerEvents={overlay.isClosing ? "none" : "auto"} accessibilityElementsHidden={overlay.isClosing} style={{ flex: 1, justifyContent: "center", padding: 20 }}>
          <Animated.View
            style={{
              position: "absolute",
              inset: 0,
              opacity: overlay.backdropProgress,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Close")}
              onPress={close}
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "rgba(0,0,0,0.4)",
              }}
            />
          </Animated.View>
          <Animated.View
            accessibilityViewIsModal
            style={{
              height: Math.min(640, height * 0.8),
              width: "100%",
              maxWidth: 560,
              alignSelf: "center",
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 16,
              overflow: "hidden",
              opacity: overlay.progress,
              transform: [
                {
                  translateY: overlay.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      overlay.isClosing ? 6 : motion.dialogOffset,
                      0,
                    ],
                  }),
                },
                {
                  scale: overlay.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [overlay.isClosing ? 0.96 : 0.95, 1],
                  }),
                },
              ],
            }}
          >
            {open ? <Choices {...props} close={dismiss} /> : null}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}
function Choices({
  label,
  value,
  load,
  queryKey,
  onChange,
  close,
  minSearchLength = 0,
  searchable = true,
  emptyMessage,
}: Props & { close: (after?: () => void) => void }) {
  const t = useT();
  const { colors } = useTheme();
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = usePaginatedQuery({
    queryKey: [...queryKey, search, page],
    queryFn: () => load(search, page),
    enabled: !searchable || search.trim().length >= minSearchLength,
  }, page, setPage, [...queryKey, search]);
  const submitSearch = () => {
    Keyboard.dismiss();
    setSearch(draft.trim());
    setPage(1);
  };
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.surface, padding: 20, gap: 12 }}
    >
      <FlatList
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="always"
        keyboardDismissMode="on-drag"
        data={q.data?.items ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: 10 }}
        ListHeaderComponent={
          <View style={{ gap: 12, paddingBottom: 8 }}>
            <Label style={{ fontSize: 20, fontWeight: "700" }}>{label}</Label>
            {searchable && <>
            <Field label={t("Search")} value={draft} onChangeText={setDraft} returnKeyType="search" onSubmitEditing={submitSearch} />
            <Button
              label={t("Search")}
              onPress={submitSearch}
            />
            </>}
            {q.isFetching ? <LoadingState /> : null}
            {q.error ? (
              <>
                <Label accessibilityRole="alert">
                  {errorText(q.error, t("Unable to load. Try again."))}
                </Label>
                <Button
                  label={t("Retry")}
                  onPress={() => {
                    void q.refetch();
                  }}
                />
              </>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: item.id === value?.id }}
            onPress={() => { Keyboard.dismiss(); close(() => onChange(item)); }}
            style={({ pressed }) => ({
              minHeight: 44,
              padding: 12,
              borderRadius: 8,
              flexDirection: "row",
              gap: 8,
              alignItems: "center",
              backgroundColor:
                item.id === value?.id
                  ? colors["brand-subtle"]
                  : pressed
                    ? colors["surface-hover"]
                    : "transparent",
            })}
          >
            <View style={{ flex: 1 }}>
              <Label>{item.label}</Label>
              {item.detail ? <Muted>{item.detail}</Muted> : null}
            </View>
            {item.id === value?.id ? (
              <Check size={18} color={colors.brand} />
            ) : null}
          </Pressable>
        )}
        ListEmptyComponent={
          !q.isFetching && !q.error ? (
            <Muted>
              {t(
                searchable && search.trim().length < minSearchLength
                  ? "Enter at least two characters to search."
                  : page === 1 && !q.data?.has_more ? emptyMessage ?? "No results found." : "No results found.",
              )}
            </Muted>
          ) : null
        }
      />
      <View style={{ gap: 10, flexShrink: 0 }}>
        <Pagination page={q.displayPage} hasMore={!!q.data?.has_more} busy={q.isFetching} onChange={q.changePage}/>
        <Button secondary label={t("Close")} onPress={() => close()} />
      </View>
    </SafeAreaView>
  );
}
