import { Image, Pressable, View, useWindowDimensions } from "react-native";
import { ArrowRight, Clock3, MapPin, Scissors, Trash2, ToggleLeft, ToggleRight, Users } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import type { ServiceListItem } from "../types/service.types";
import { Card, Label, Muted } from "./ui";

export function ServiceDirectoryCard({service: s, price, onOpen, onToggle, onDelete}: {service: ServiceListItem; price: string; onOpen: () => void; onToggle?: () => void; onDelete?: () => void}) {
  const {colors} = useTheme(), t = useT(), {width, fontScale} = useWindowDimensions();
  const wide = width >= 640 * Math.max(1, fontScale);
  const accent = s.category?.color ?? colors.brand;
  const hours = Math.floor(s.duration_minutes / 60), minutes = s.duration_minutes % 60;
  const duration = [hours ? `${hours} ${t("hr")}` : "", minutes || !hours ? `${minutes} ${t("min")}` : ""].filter(Boolean).join(" ");
  const image = s.image_url || s.banner_url;
  const Toggle = s.is_active ? ToggleRight : ToggleLeft;
  return <Card style={{padding: wide ? 16 : 12, gap: 12, opacity: s.is_active ? 1 : .75}}>
    <Pressable accessibilityRole="button" accessibilityLabel={s.name} onPress={onOpen} style={{flexDirection: wide ? "row" : "column", gap: 12, alignItems: wide ? "center" : "stretch"}}>
      <View style={{width: wide ? 64 : "100%", height: wide ? 64 : 80, borderRadius: 12, overflow: "hidden", backgroundColor: colors["brand-subtle"], alignItems: "center", justifyContent: "center"}}>
        {image ? <Image source={{uri: image}} style={{width: "100%", height: "100%"}} /> : <Scissors size={20} color={accent} />}
      </View>
      <View style={{flex: wide ? 1 : undefined, minWidth: 0}}>
        <View style={{flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8}}>
          <Label style={{fontFamily: fonts.bold, fontSize: wide ? 16 : 14, flexShrink: 1}}>{s.name}</Label>
          <Label style={{fontFamily: fonts.bold, fontSize: 10, lineHeight: 14, letterSpacing: .5, textTransform: "uppercase", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, color: s.is_active ? colors.success : colors["text-muted"], backgroundColor: s.is_active ? colors["success-subtle"] : colors["surface-muted"]}}>{t(s.is_active ? "Active" : "Inactive")}</Label>
          {s.category && <Muted style={{fontSize: 12, lineHeight: 16, borderWidth: 1, borderColor: accent, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2}}>{s.category.name}</Muted>}
        </View>
        <Muted numberOfLines={1} style={{marginTop: 4}}>{s.description || t("No description added")}</Muted>
        <View style={{marginTop: 8, flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 4}}>
          {[{Icon: Clock3, text: duration}, {Icon: MapPin, text: `${s.branches_count} ${t(s.branches_count === 1 ? "branch" : "branches")}`}, {Icon: Users, text: `${s.workers_count} ${t(s.workers_count === 1 ? "worker" : "workers")}`}].map(({Icon, text}, index) => <View key={index} style={{flexDirection: "row", gap: 6, alignItems: "center"}}><Icon size={14} color={colors["text-muted"]}/><Muted style={{fontSize: 12, lineHeight: 16}}>{text}</Muted></View>)}
        </View>
      </View>
    </Pressable>
    <View style={{borderTopWidth: 1, borderColor: colors.border, paddingTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8}}>
      <View style={{flexShrink: 1}}><Label style={{fontFamily: fonts.bold, fontSize: 16}}>{price}</Label><Muted style={{fontSize: 11, lineHeight: 16, color: colors["text-subtle"]}}>{t("Base price")}</Muted></View>
      <View style={{flexDirection: "row", alignItems: "center", gap: 4}}>
        {onToggle && <Pressable accessibilityRole="button" accessibilityLabel={t(s.is_active ? "Deactivate service" : "Activate service")} onPress={onToggle} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><Toggle size={16} color={colors["text-muted"]}/></Pressable>}
        {onDelete && <Pressable accessibilityRole="button" accessibilityLabel={t("Delete service")} onPress={onDelete} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><Trash2 size={16} color={colors["text-subtle"]}/></Pressable>}
        <Pressable accessibilityRole="button" accessibilityLabel={t("Manage {{name}}", {name: s.name})} onPress={onOpen} style={{width: 44, height: 44, alignItems: "center", justifyContent: "center"}}><View style={{width: 36, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: "#4f46e5"}}><ArrowRight size={16} color="#fff"/></View></Pressable>
      </View>
    </View>
  </Card>;
}
