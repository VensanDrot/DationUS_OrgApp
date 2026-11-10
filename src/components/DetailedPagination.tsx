import { useState } from "react";
import { Pressable, TextInput, View, useWindowDimensions } from "react-native";
import { ChevronLeft, ChevronRight, ChevronsLeft } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { pageFromInput, paginationWindow } from "../lib/pagination";
import { OptionPicker } from "./WorkflowControls";
import { Label, Muted } from "./ui";
export type DetailedPaginationProps = {page: number; pageSize: number; total: number; summaryText?: string; busy: boolean; onChange: (page: number) => void; alwaysShow?: boolean; pageSizeOptions?: number[]; onPageSizeChange?: (size: number) => void};
export function DetailedPagination({page, pageSize, total, summaryText, busy, onChange, alwaysShow = false, pageSizeOptions, onPageSizeChange}: DetailedPaginationProps) {
  const {colors} = useTheme(), t = useT(), {width, fontScale} = useWindowDimensions();
  const pages = Math.max(1, Math.ceil(total / Math.max(1, pageSize))), current = Math.max(1, Math.min(page, pages));
  const [navigationWidth, setNavigationWidth] = useState(0);
  const [draft, setDraft] = useState({page: current, value: ""});
  const input = draft.page === current ? draft.value : "";
  const setInput = (value: string) => setDraft({page: current, value});
  if (pages === 1 && !alwaysShow && page === current) return null;
  const change = (next: number) => { if (!busy && next !== page && next >= 1 && next <= pages) onChange(next); };
  const commit = () => { const next = pageFromInput(input, current, pages); setInput(""); change(next); };
  const wide = width >= 900 * Math.max(1, fontScale);
  const compact = navigationWidth < 560 * Math.max(1, fontScale);
  return <View style={{flexDirection: wide ? "row" : "column", alignItems: wide ? "center" : "stretch", justifyContent: "space-between", gap: 12, paddingTop: 8}}>
    <Muted style={{fontSize: 12, lineHeight: 16}}>{summaryText ?? t("Showing {{from}}–{{to}} of {{total}}", {from: total === 0 ? 0 : (current - 1) * pageSize + 1, to: Math.min(current * pageSize, total), total})}</Muted>
    <View style={{gap: 10, flex: wide ? 1 : undefined, minWidth: 0}}>
    <View onLayout={(event) => setNavigationWidth(event.nativeEvent.layout.width)} style={{flexDirection: "row", flexWrap: "nowrap", alignItems: "center", gap: 6}}>
      <Pressable accessibilityRole="button" accessibilityLabel={t("First page")} disabled={busy || page === 1} onPress={() => change(1)} style={{width:44,height:44,alignItems:"center",justifyContent:"center",opacity:busy || page === 1 ? .35 : 1,borderWidth:1,borderColor:colors.border,borderRadius:8}}><ChevronsLeft size={16} color={colors["text-muted"]}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t("Previous page")} disabled={busy || page === 1} onPress={() => change(Math.min(page - 1, pages))} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: busy || page === 1 ? .35 : 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8}}><ChevronLeft size={16} color={colors["text-muted"]}/></Pressable>
      {compact ? <Label accessibilityLabel={t("Page {{page}} of {{total}}", {page: current, total: pages})} style={{flex: 1, textAlign: "center", fontSize: 14, fontFamily: fonts.semibold}}>{current} / {pages}</Label> : paginationWindow(current, pages).map((value, i) => value === "…" ? <Muted key={`gap-${i}`}>…</Muted> : <Pressable key={value} accessibilityRole="button" accessibilityLabel={t("Page {{page}}", {page: value})} accessibilityState={{selected: value === current, disabled: busy}} disabled={busy} onPress={() => change(value)} style={{minWidth: 44, height: 44, paddingHorizontal: 8, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: value === current ? colors["brand-subtle"] : "transparent", opacity: busy ? .5 : 1}}><Label style={{fontSize: 12, fontFamily: fonts.semibold, color: value === current ? colors.brand : colors["text-muted"]}}>{value}</Label></Pressable>)}
      <Pressable accessibilityRole="button" accessibilityLabel={t("Next page")} disabled={busy || current === pages} onPress={() => change(current + 1)} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center", opacity: busy || current === pages ? .35 : 1, borderWidth: 1, borderColor: colors.border, borderRadius: 8}}><ChevronRight size={16} color={colors["text-muted"]}/></Pressable>
    </View>
    <View style={{flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10}}>
      <TextInput placeholder={t("Page #")} placeholderTextColor={colors["text-muted"]} accessibilityLabel={t("Go to page")} value={input} onChangeText={(value) => setInput(value.replace(/\D/g, ""))} onBlur={commit} onSubmitEditing={commit} editable={!busy && pages > 1} keyboardType="number-pad" returnKeyType="done" maxLength={10} style={{height: 44, width: 80, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 8, color: colors.text, fontSize: 12, fontFamily: fonts.medium}}/>
      {pageSizeOptions && onPageSizeChange && <View style={{width: 80}}><OptionPicker hideLabel label={t("Rows per page")} value={String(pageSize)} options={pageSizeOptions.map((size) => ({value: String(size), label: String(size)}))} disabled={busy} onChange={(value) => {if (!busy) onPageSizeChange(Number(value));}}/></View>}
    </View>
    </View>
  </View>;
}
