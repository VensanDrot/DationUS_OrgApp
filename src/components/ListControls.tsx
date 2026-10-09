import { DetailedPagination, type DetailedPaginationProps } from "./DetailedPagination";
import { Pressable, TextInput, View } from "react-native";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw,
} from "lucide-react-native";
import { Label } from "./ui";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
export function SearchBar({
  value,
  onChange,
  onSearch,
  label,
  autoSearch = false,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  label?: string;
  autoSearch?: boolean;
}) {
  const { colors } = useTheme();
  const t = useT();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        backgroundColor: colors.surface,
        paddingLeft: 14,
      }}
    >
      <Search size={18} color={colors["text-subtle"]} />
      <TextInput
        accessibilityLabel={label ?? t("Search")}
        placeholder={label ?? t("Search")}
        placeholderTextColor={colors["text-subtle"]}
        value={value}
        onChangeText={onChange}
        returnKeyType="search"
        onSubmitEditing={onSearch}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: 44,
          paddingHorizontal: 10,
          fontSize: 14,
          fontFamily: fonts.regular,
          color: colors.text,
        }}
      />
      {!autoSearch ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Search")}
          onPress={onSearch}
          style={{ padding: 12 }}
        >
          <Search size={18} color={colors.brand} />
        </Pressable>
      ) : null}
    </View>
  );
}
export function Pagination({
  page,
  hasMore,
  busy,
  onChange,
  onRefresh,
  total, pageSize, alwaysShow, pageSizeOptions, onPageSizeChange,
}: {
  page: number;
  hasMore: boolean;
  busy: boolean;
  onChange: (page: number) => void;
  onRefresh?: () => void;
} & Partial<Pick<DetailedPaginationProps, "total" | "pageSize" | "alwaysShow" | "pageSizeOptions" | "onPageSizeChange">>) {
  const { colors } = useTheme();
  const t = useT();
  if (total !== undefined && pageSize) return <DetailedPagination {...{page, pageSize, total, busy, onChange, alwaysShow, pageSizeOptions, onPageSizeChange}} />;
  if (page === 1 && !hasMore) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        paddingTop: 8,
      }}
    >
      {onRefresh ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Refresh")}
          disabled={busy}
          onPress={onRefresh}
          style={{
            minHeight: 44,
            minWidth: 44,
            alignItems: "center",
            justifyContent: "center",
            opacity: busy ? 0.5 : 1,
          }}
        >
          <RefreshCw size={18} color={colors["text-muted"]} />
        </Pressable>
      ) : (
        <View />
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Previous")}
          accessibilityState={{ disabled: page === 1 || busy }}
          disabled={page === 1 || busy}
          onPress={() => onChange(page - 1)}
          style={{
            padding: 12,
            borderWidth: 1,
            borderRadius: 10,
            borderColor: colors.border,
            opacity: page === 1 || busy ? 0.4 : 1,
          }}
        >
          <ChevronLeft size={18} color={colors.text} />
        </Pressable>
        <Label>{page}</Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Next")}
          accessibilityState={{ disabled: !hasMore || busy }}
          disabled={!hasMore || busy}
          onPress={() => onChange(page + 1)}
          style={{
            padding: 12,
            borderWidth: 1,
            borderRadius: 10,
            borderColor: colors.border,
            opacity: !hasMore || busy ? 0.4 : 1,
          }}
        >
          <ChevronRight size={18} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}
export function RowLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 44,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <Label
        style={{
          flex: 1,
          flexShrink: 1,
          fontSize: 14,
          fontFamily: fonts.medium,
          color: colors.brand,
        }}
      >
        {label}
      </Label>
      <ChevronRight size={18} color={colors.brand} />
    </Pressable>
  );
}

export function BackButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} disabled={disabled}
      accessibilityState={{disabled}} hitSlop={12}
      style={{alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 6, minHeight: 20, opacity: disabled ? .5 : 1}}>
      <ArrowLeft size={16} color={colors["text-muted"]} />
      <Label style={{fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors["text-muted"]}}>{label}</Label>
    </Pressable>
  );
}
