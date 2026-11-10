import { View } from "react-native";
import { MapPin, UsersRound } from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import type { WorkerOrganization } from "../lib/organizations";
import type { Booking } from "../types/booking.types";
import { Label, Muted } from "./ui";
import { WorkerActions } from "./WorkerActions";

export function WorkerAppointmentCard({bookings, org, detailed = false, readError, onRetry, beforeNavigate}: {bookings: Booking[]; org: WorkerOrganization; detailed?: boolean; readError?: string; onRetry?: () => void; beforeNavigate?: (navigate: () => void) => void}) {
  const t = useT(), {colors} = useTheme(), locale = usePreferences(s=>s.locale);
  const first = bookings[0];
  if (!first) return null;
  const group = !!first.class_session_id;
  const started = first.status === "IN_PROGRESS";
  const money = (amount:number, currency=first.currency) => new Intl.NumberFormat(locale,{style:"currency",currency}).format(amount/100);
  const time = (value:string) => new Intl.DateTimeFormat(locale,{timeZone:first.branch_timezone_snapshot,hour:"numeric",minute:"2-digit"}).format(new Date(value));
  const due = (b:Booking) => Math.max(0,b.total_cents-b.paid_cents-(b.class_coverage_cents??0));
  const status = (b:Booking) => t(({CONFIRMED:"Confirmed",IN_PROGRESS:"In progress",COMPLETED:"Completed",NO_SHOW:"No-show",CANCELLED:"Cancelled",PENDING:"Pending"} as Record<string,string>)[b.status]??b.status);
  const fullyPaid = first.payment_status === "PAID" && due(first)===0;
  const additional = Math.max(0,first.total_cents-(first.class_coverage_cents??0));
  return <View style={{borderRadius:16,borderWidth:1,borderColor:started&&!group?colors.brand:colors.border,backgroundColor:colors.surface,overflow:"hidden"}}>
    <View style={{paddingHorizontal:20,paddingVertical:16,gap:12}}>
      <View style={{flexDirection:"row",gap:16,alignItems:"flex-start"}}>
        <View style={{flex:1,minWidth:0,gap:4}}>
          <View style={{flexDirection:"row",gap:8,alignItems:"center"}}>
            {group ? <UsersRound size={20} color={colors.brand}/> : null}
            <Label numberOfLines={1} style={{flex:1,fontSize:18,fontFamily:fonts.semibold}}>{group?first.service_name_snapshot:first.customer_name_snapshot}</Label>
          </View>
          <Muted style={{fontSize:14}}>{group ? `${bookings.length} ${t(bookings.length===1?"attendee":"attendees")} · ${first.duration_minutes} ${t("min")}` : `${first.service_name_snapshot} · ${first.duration_minutes} ${t("min")} · ${first.class_enrollment_id?t("Covered by enrollment"):money(first.total_cents)}`}</Muted>
          {!group && first.class_enrollment_id && additional>0 ? <Muted style={{fontSize:12}}>{t("Additional charges")}: {money(additional)}</Muted> : null}
          <View style={{flexDirection:"row",alignItems:"center",gap:6,marginTop:4}}><MapPin size={14} color={colors["text-subtle"]}/><Muted style={{fontSize:12,flex:1}}>{first.branch_name_snapshot}</Muted></View>
          {!group && first.intake_channel ? <Muted style={{fontSize:12}}>{t(first.intake_channel==="WALK_IN"?"Walk-in":"Phone booking")}</Muted> : null}
          {!group && first.customer_notes ? <Muted style={{fontSize:14,borderLeftWidth:2,borderColor:colors.brand,paddingLeft:12,marginTop:8}}>{first.customer_notes}</Muted> : null}
        </View>
        <View style={{alignItems:"flex-end",gap:4}}><Label style={{fontSize:16,fontFamily:fonts.bold}}>{time(first.starts_at)}</Label><Muted style={{fontSize:12}}>{time(first.ends_at)}</Muted></View>
      </View>
      {detailed ? <View style={{gap:4}}>
        <Muted>{t("Date")}: {new Intl.DateTimeFormat(locale,{timeZone:first.branch_timezone_snapshot,dateStyle:"full"}).format(new Date(first.starts_at))}</Muted>
        <Muted>{t("Assigned to")}: {first.worker_name_snapshot}</Muted>
      </View> : null}
      {!group ? <View style={{flexDirection:"row",flexWrap:"wrap",gap:8}}>
        <Label style={{fontSize:10,fontFamily:fonts.semibold,paddingHorizontal:10,paddingVertical:4,borderRadius:20,textTransform:"uppercase",color:started?colors.brand:colors["text-muted"],backgroundColor:started?colors["brand-subtle"]:colors["surface-muted"]}}>{status(first)}</Label>
        <Label style={{fontSize:10,fontFamily:fonts.semibold,paddingHorizontal:10,paddingVertical:4,borderRadius:20,color:fullyPaid?colors.success:colors.warning,backgroundColor:fullyPaid?colors["success-subtle"]:colors["warning-subtle"]}}>{fullyPaid?t("Paid"):`${money(due(first))} · ${t("Amount due")}`}</Label>
      </View> : null}
    </View>
    {bookings.map(booking=><View key={booking.id} style={{borderTopWidth:1,borderColor:colors.border,paddingHorizontal:20,paddingVertical:12,gap:12}}>
      {group ? <View style={{gap:4}}><Label numberOfLines={1} style={{fontFamily:fonts.semibold,fontSize:14}}>{booking.customer_name_snapshot}</Label><Muted style={{fontSize:12}}>{status(booking)} · {booking.class_enrollment_id&&!due(booking)?t("Covered by enrollment"):due(booking)?`${money(due(booking),booking.currency)} ${t("Amount due")}`:t("Paid")}</Muted></View> : null}
      {detailed ? <View style={{gap:4}}>
        <Muted>{t(booking.payment_status)}</Muted>
        <Label>{t("Paid so far")}: {money(booking.paid_cents,booking.currency)}</Label>
        <Label>{t("Amount due")}: {money(due(booking),booking.currency)}</Label>
        {group && booking.customer_notes ? <Muted>{t("Customer note")}: {booking.customer_notes}</Muted> : null}
      </View> : null}
      {booking.worker_can_manage===false ? <Muted style={{fontSize:12}}>{t("Lead master manages attendee actions")}</Muted> : <WorkerActions booking={booking} org={org} readError={readError} onRetry={onRetry} beforeNavigate={beforeNavigate}/>}
    </View>)}
  </View>;
}
