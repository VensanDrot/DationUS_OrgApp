import type { ReactNode } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";
import { fonts, useTheme } from "../../design/theme";
import { useT } from "../../lib/i18n";
import { usePreferences } from "../../lib/preferences";
import type { Booking } from "../../types/booking.types";
import { Label, Muted } from "../ui";
import { StatusBadge } from "../StatusBadge";

export function BookingListRow({booking: b, actions, onOpen}: {booking: Booking; actions: ReactNode; onOpen?: () => void}) {
 const t = useT(), {colors} = useTheme(), locale = usePreferences(s => s.locale), {width, fontScale} = useWindowDimensions();
 const wide = width >= 1180 * Math.max(1, fontScale);
 const fee = b.status === "CANCELLED" || b.status === "NO_SHOW";
 const money = (cents: number) => new Intl.NumberFormat(locale, {style:"currency", currency:b.currency}).format(cents / 100);
 const additional = Math.max(0, b.total_cents - (b.class_coverage_cents ?? 0));
 const payment = fee ? b.cancellation_fee_waived ? "Fee waived" : b.cancellation_fee_cents === 0 ? "No fee" : b.cancellation_fee_payment_status ?? "UNPAID" : b.payment_status;
 const paymentLabels: Record<string,string> = {UNPAID:"Unpaid", PARTIALLY_PAID:"Partially paid", PAID:"Paid", REFUNDED:"Refunded"};
 const tone = payment === "PAID" ? "success" : payment === "UNPAID" || payment === "PARTIALLY_PAID" ? "warning" : null;
 const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, {...options,timeZone:b.branch_timezone_snapshot}).format(new Date(b.starts_at));
 const customer = <View style={{flexDirection:"row",gap:12,alignItems:"center",flex:1,minWidth:0}}>
   <View style={{width:36,height:36,borderRadius:18,backgroundColor:colors["brand-subtle"],alignItems:"center",justifyContent:"center"}}><Label style={{fontFamily:fonts.semibold,color:colors.brand,fontSize:12}}>{b.customer_name_snapshot.trim().charAt(0).toUpperCase()}</Label></View>
   <View style={{flex:1,minWidth:0}}><Label numberOfLines={1} style={{fontFamily:fonts.semibold,fontSize:14}}>{b.customer_name_snapshot}</Label><Muted numberOfLines={1} style={{fontSize:12,lineHeight:16}}>{b.branch_name_snapshot}</Muted></View>
 </View>;
 const date = <View style={{alignItems:wide?"flex-start":"flex-end"}}><Label style={{fontFamily:fonts.semibold,fontSize:14}}>{format({dateStyle:"medium"})}</Label><Muted style={{fontSize:12,lineHeight:16}}>{format({hour:"numeric",minute:"2-digit"})} · {b.duration_minutes} {t("min")}</Muted></View>;
 const service = <View style={{flex:wide?1:undefined,minWidth:0}}><Label numberOfLines={1} style={{fontFamily:fonts.medium}}>{b.service_name_snapshot}</Label><Muted numberOfLines={1} style={{fontSize:12,lineHeight:16}}>{b.worker_name_snapshot}</Muted></View>;
 const paymentView = <View style={{gap:4,flexShrink:1}}>
   <Label style={{fontFamily:fonts.semibold}}>{fee ? money(b.cancellation_fee_cents) : b.class_enrollment_id ? t("Covered by enrollment") : money(b.total_cents)}</Label>
   {!fee && b.class_enrollment_id && additional > 0 && <Muted style={{fontSize:12,lineHeight:16}}>{t("Additional charges")}: {money(additional)}</Muted>}
   {fee && <Muted style={{fontSize:11,lineHeight:16}}>{t(b.status === "NO_SHOW" ? "No-show fee" : "Cancellation fee")}</Muted>}
   <Label style={{alignSelf:"flex-start",fontSize:11,lineHeight:16,fontFamily:fonts.semibold,paddingHorizontal:6,paddingVertical:2,borderRadius:6,color:tone?colors[tone]:colors["text-muted"],backgroundColor:tone?colors[`${tone}-subtle`]:colors["surface-muted"]}}>{t(paymentLabels[payment] ?? payment)}</Label>
 </View>;
 return <View style={{borderWidth:1,borderColor:colors.border,borderRadius:12,backgroundColor:colors.surface,padding:16,gap:12,flexDirection:wide?"row":"column",alignItems:wide?"center":"stretch"}}>
   <Pressable accessibilityRole="button" accessibilityLabel={`${t("Open booking details")}: ${b.customer_name_snapshot}`} disabled={!onOpen} onPress={onOpen} style={({pressed})=>({flex:wide?1:undefined,gap:12,flexDirection:wide?"row":"column",alignItems:wide?"center":"stretch",opacity:pressed?0.7:1})}>
   {wide ? <><View style={{width:136}}>{date}</View>{customer}{service}<View style={{width:128}}>{paymentView}</View><StatusBadge status={b.status}/></> : <><View style={{flexDirection:"row",gap:12,alignItems:"center"}}>{customer}{date}</View>{service}<View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:12}}>{paymentView}<StatusBadge status={b.status}/></View></>}
   </Pressable>
   <View style={{borderTopWidth:wide?0:1,borderColor:colors.border,paddingTop:wide?0:8}}>{actions}</View>
 </View>;
}
