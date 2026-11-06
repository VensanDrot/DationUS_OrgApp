import { DetailedPagination, type DetailedPaginationProps } from "./DetailedPagination";
import { Pressable, TextInput, View } from "react-native";
import {
  ArrowLeft,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  Search,
  RefreshCw,
  X,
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
  onClear,
}: {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  label?: string;
  autoSearch?: boolean;
  onClear?: () => void;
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
      {value && onClear ? <Pressable accessibilityRole="button" accessibilityLabel={t("Clear search")} onPress={onClear} style={{ minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" }}><X size={18} color={colors["text-muted"]} /></Pressable> : null}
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
  const change = (next: number) => { if (!busy && next >= 1 && next !== page && next <= page + (hasMore ? 1 : 0)) onChange(next); };
  const control = (label: string, target: number, disabled: boolean, icon: React.ReactNode) => <Pressable accessibilityRole="button" accessibilityLabel={t(label)} accessibilityState={{disabled}} disabled={disabled} onPress={()=>change(target)} style={({pressed})=>({width:44,height:44,borderWidth:1,borderColor:colors.border,borderRadius:8,alignItems:"center",justifyContent:"center",opacity:disabled?.35:pressed?.7:1})}>{icon}</Pressable>;
  const pages = Array.from(new Set([1, Math.max(1,page-1), page, ...(hasMore?[page+1]:[])]));
  return <View style={{flexDirection:"row",flexWrap:"wrap",alignItems:"center",justifyContent:"flex-end",gap:6,paddingTop:8}}>
    {onRefresh?<Pressable accessibilityRole="button" accessibilityLabel={t("Refresh")} disabled={busy} onPress={onRefresh} style={{width:44,height:44,alignItems:"center",justifyContent:"center"}}><RefreshCw size={18} color={colors["text-muted"]}/></Pressable>:null}
    {control("First page",1,busy||page===1,<ChevronsLeft size={18} color={colors["text-muted"]}/>)}
    {control("Previous page",page-1,busy||page===1,<ChevronLeft size={18} color={colors["text-muted"]}/>)}
    {pages.map((n,i)=><View key={n} style={{flexDirection:"row",alignItems:"center",gap:6}}>{i>0&&n>pages[i-1]+1?<Label>…</Label>:null}<Pressable accessibilityRole="button" accessibilityLabel={t("Page {{page}}",{page:n})} accessibilityState={{selected:n===page,disabled:busy}} disabled={busy} onPress={()=>change(n)} style={{minWidth:44,height:44,borderRadius:8,alignItems:"center",justifyContent:"center",backgroundColor:n===page?colors["brand-subtle"]:"transparent",opacity:busy?.5:1}}><Label style={{fontSize:14,color:n===page?colors.brand:colors["text-muted"]}}>{n}</Label></Pressable></View>)}
    {control("Next page",page+1,busy||!hasMore,<ChevronRight size={18} color={colors["text-muted"]}/>)}
  </View>;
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
