import { isAxiosError } from "axios";
import { SheetPresence } from "./SheetPresence";
import { useNow } from "../hooks/useNow";
import { scheduleRanges } from "../lib/workerScheduleRanges";
import type { WorkerSchedule } from "../types/schedule.types";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react-native";
import { Sheet } from "./Sheet";
import { WorkerAppointmentCard } from "./WorkerAppointmentCard";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, ScrollView, View, Pressable, useWindowDimensions } from "react-native";
import { useIsMutating, useQuery } from "@tanstack/react-query";
import { addDays, format, parseISO, startOfWeek } from "date-fns";
import { useOrganization } from "../lib/organizations";
import { useSession, errorText, api } from "../lib/session";
import { fetchWorkerBookings } from "../lib/workerBookings";
import {
  appointmentLanes,
  calendarEvents,
  localMinutes,
} from "../lib/bookingCalendar";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { useTheme } from "../design/theme";
import { Label, Muted, Button } from "./ui";
import { LoadingState } from "./LoadingState";
import { ErrorState } from "./PageElements";
const HOUR = 144, WIDTH = 192, AXIS = 64, HEADER = 72;
export function WorkerWeek({
  date,
  onChange,
  today,
  bookingAction,
}: {
  date: string;
  today?: string;
  bookingAction?: ReactNode;
  onChange: (v: string) => void;
}) {
  const { height } = useWindowDimensions();
  const viewportHeight = Math.min(736, Math.max(384, height - 288));
  const [scrollY] = useState(() => new Animated.Value(0));
  const t = useT(),
    org = useOrganization((s) => s.workerOrganization)!,
    user = useSession((s) => s.user)!,
    locale = usePreferences((s) => s.locale),
    { colors } = useTheme(),
    vertical = useRef<ScrollView>(null),
    horizontal = useRef<ScrollView>(null),
    focusKey = useRef("");
  const now = useNow(),
    [focusRequest, setFocusRequest] = useState(0);
  const timezone =
    org.branches.find((b) => b.is_primary)?.timezone ??
    org.branches[0]?.timezone ??
    Intl.DateTimeFormat().resolvedOptions().timeZone;
  const nowMinutes = localMinutes(new Date(now).toISOString(), timezone);
  const [selected, setSelected] = useState<string | null>(null);
  const start = startOfWeek(parseISO(date), { weekStartsOn: 1 }),
    days = Array.from({ length: 7 }, (_, i) =>
      format(addDays(start, i), "yyyy-MM-dd"),
    );
  const q = useQuery({
    queryKey: ["worker", org.id, org.worker_id, user.id, "week", days[0]],
    queryFn: async ({ signal }) => {
      const lists = await Promise.all(
        days.map((day) => fetchWorkerBookings(org.id, { date: day }, signal)),
      );
      return [...new Map(lists.flat().map((b) => [b.id, b])).values()];
    },
    refetchInterval: 30000,
  });
  const schedule = useQuery({
    queryKey: ["worker", org.id, org.worker_id, user.id, "schedule", days[0]],
    queryFn: async ({ signal }) =>
      (
        await api.get<WorkerSchedule>(`/worker/${org.id}/schedule`, {
          signal,
          params: { date_from: days[0], date_to: days[6] },
        })
      ).data,
  });
  const busy = useIsMutating() > 0;
  const readError = q.error ?? schedule.error;
  const restrictedRead = [q.error, schedule.error].some(error => isAxiosError(error) && !!error.response && error.response.status < 500);
  const focus = () => {
    const key = `${days[0]}:${schedule.dataUpdatedAt}:${focusRequest}`;
    if (
      !schedule.data ||
      !vertical.current ||
      !horizontal.current ||
      focusKey.current === key
    )
      return;
    focusKey.current = key;
    const starts = days.flatMap((day) =>
      scheduleRanges(schedule.data, day).map((r) => r.start),
    );
    const todayIndex = today ? days.indexOf(today) : -1;
    const minute =
      todayIndex >= 0 ? nowMinutes : starts.length ? Math.min(...starts) : 540;
    vertical.current?.scrollTo({
      y: Math.max(0, (minute * HOUR) / 60 - (viewportHeight - HEADER) / 2),
      animated: false,
    });
    if (todayIndex >= 0)
      horizontal.current?.scrollTo({
        x: todayIndex * WIDTH,
        animated: false,
      });
  };
  useEffect(() => {
    focus();
  });
  return (
    <View style={{ gap: 16 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button
          variant="secondary"
          size="sm"
          style={{paddingHorizontal:10,minWidth:44}}
          label=""
          disabled={busy}
          accessibilityLabel={t("Previous week")}
          leading={<ChevronLeft size={18} color={colors.text} />}
          onPress={() => onChange(format(addDays(start, -7), "yyyy-MM-dd"))}
        />
        {today ? (
          <Button
            variant="secondary"
            size="sm"
            label={t("Today")}
            disabled={busy}
            onPress={() => {
              setFocusRequest((value) => value + 1);
              focusKey.current = "";
              onChange(today);
            }}
          />
        ) : null}
        <Button
          variant="secondary"
          size="sm"
          style={{paddingHorizontal:10,minWidth:44}}
          label=""
          disabled={busy}
          accessibilityLabel={t("Next week")}
          leading={<ChevronRight size={18} color={colors.text} />}
          onPress={() => onChange(format(addDays(start, 7), "yyyy-MM-dd"))}
        />
      </View>
      {bookingAction}
      <View style={{flexDirection:"row",alignItems:"center",gap:8}}><CalendarDays size={16} color={colors["text-muted"]}/><Label style={{fontWeight:"600",fontSize:14}}>
        {new Intl.DateTimeFormat(locale, {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(parseISO(days[0]))}{" "}
        –{" "}
        {new Intl.DateTimeFormat(locale, {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(parseISO(days[6]))}
      </Label></View>
      <View style={{flexDirection:"row",flexWrap:"wrap",gap:16}}>
        {[ ["Working hours",colors["brand-subtle"]], ["Appointment",colors.brand] ].map(([label,color])=><View key={label} style={{flexDirection:"row",alignItems:"center",gap:6}}><View style={{width:10,height:10,borderRadius:2,backgroundColor:color}}/><Muted style={{fontSize:12}}>{t(label)}</Muted></View>)}
      </View>
      {readError ? <ErrorState message={errorText(readError, t("Unable to load. Try again."))} onRetry={() => { void q.refetch(); void schedule.refetch(); }} /> : null}
      {q.isPending || schedule.isPending ? (
        <LoadingState />
      ) : restrictedRead || !q.data || !schedule.data ? null : (
        <View style={{height:viewportHeight,borderRadius:16,borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,overflow:"hidden"}}>
        <ScrollView horizontal ref={horizontal} showsHorizontalScrollIndicator={false}>
          <View>
            <View style={{ flexDirection: "row", paddingLeft: AXIS, height:HEADER }}>
              {days.map((day) => (
                <View
                  key={day}
                  style={{
                    width: WIDTH,
                    height:HEADER,
                    paddingHorizontal:12,paddingVertical:10,
                    borderRightWidth:1,
                    borderBottomWidth: 1,
                    backgroundColor:
                      day === today ? colors["brand-subtle"] : colors.surface,
                    borderColor: colors.border,
                  }}
                >
                  <Muted style={{fontSize:12,fontWeight:"600",textTransform:"uppercase"}}>{new Intl.DateTimeFormat(locale,{weekday:"short"}).format(parseISO(day))}</Muted>
                  <Label style={{fontSize:18,fontWeight:"700",marginTop:4,color:day===today?colors.brand:colors.text}}>{parseISO(day).getDate()}</Label>
                </View>
              ))}
            </View>
            <Animated.ScrollView
              ref={vertical}
              nestedScrollEnabled
              style={{ height: viewportHeight - HEADER }}
              onScroll={Animated.event([{nativeEvent:{contentOffset:{y:scrollY}}}],{useNativeDriver:true})}
              scrollEventThrottle={16}
              onLayout={focus}
              onContentSizeChange={focus}
            >
              <View style={{ height: 24 * HOUR, flexDirection: "row" }}>
                <View style={{ width: AXIS }}/>
                {days.map((day) => {
                  const events = appointmentLanes(
                    org.branches.flatMap((branch) =>
                      calendarEvents(
                        (q.data ?? []).filter((b) => b.branch_id === branch.id),
                        day,
                        branch.timezone,
                      ),
                    ),
                  );
                  return (
                    <View
                      key={day}
                      style={{
                        width: WIDTH,
                        backgroundColor: day === today ? `${colors.brand}06` : `${colors["surface-muted"]}33`,
                        borderLeftWidth: 1,
                        borderColor: colors.border,
                      }}
                    >
                      {scheduleRanges(schedule.data, day).map((range, i) => (
                        <View
                          key={`hours-${i}`}
                          pointerEvents="none"
                          style={{
                            position: "absolute",
                            top: (range.start * HOUR) / 60,
                            height: ((range.end - range.start) * HOUR) / 60,
                            left: 0,
                            right: 0,
                            backgroundColor: colors["brand-subtle"],
                            opacity:0.45,
                            borderRadius:6,
                          }}
                        />
                      ))}
                      {Array.from({ length: 24 }, (_, h) => (
                        <View
                          key={h}
                          style={{
                            position: "absolute",
                            top: h * HOUR,
                            left: 0,
                            right: 0,
                            borderTopWidth: 1,
                            borderColor: colors.border,
                          }}
                        />
                      ))}
                      {day === today ? (
                        <View
                          pointerEvents="none"
                          accessibilityLabel={`${t("Current time")}: ${new Intl.DateTimeFormat(locale,{timeZone:timezone,hour:"numeric",minute:"2-digit"}).format(new Date(now))}`}
                          style={{
                            position: "absolute",
                            top: (nowMinutes * HOUR) / 60,
                            left: 0,
                            right: 0,
                            borderTopWidth: 2,
                            borderColor: colors.danger,
                            zIndex: 2,
                          }}
                        >
                          <View style={{position:"absolute",left:-4,top:-5,width:10,height:10,borderRadius:5,backgroundColor:colors.danger,borderWidth:2,borderColor:colors.surface}}/>
                          <View style={{position:"absolute",right:4,top:-10,backgroundColor:colors.danger,paddingHorizontal:5,paddingVertical:1,borderRadius:3}}><Label style={{fontSize:9,lineHeight:12,fontWeight:"700",color:"#fff"}}>{new Intl.DateTimeFormat(locale,{timeZone:timezone,hour:"numeric",minute:"2-digit"}).format(new Date(now))}</Label></View>
                        </View>
                      ) : null}
                      {events.map((e) => {
                        const b = e;
                        return (
                          <Pressable
                            key={b.id}
                            accessibilityRole="button"
                            accessibilityLabel={`${b.service_name_snapshot}, ${b.customer_name_snapshot}, ${b.branch_name_snapshot}`}
                            onPress={() => setSelected(b.id)}
                            style={{
                              position: "absolute",
                              top: (e.start * HOUR) / 60,
                              height: Math.max(
                                44,
                                ((e.end - e.start) * HOUR) / 60,
                              ),
                              left: 4 + e.lane * ((WIDTH - 8) / e.laneCount),
                              width: (WIDTH - 8) / e.laneCount - 2,
                              padding: 6,
                              borderRadius: 8,
                              borderWidth: 1,
                              borderColor: colors.brand,
                              backgroundColor: colors["brand-subtle"],
                              overflow: "hidden",
                            }}
                          >
                            <Label
                              numberOfLines={1}
                              style={{ fontSize: 12, fontWeight: "600" }}
                            >
                              {b.service_name_snapshot}
                            </Label>
                            <Label numberOfLines={1} style={{ fontSize: 11 }}>
                              {b.customer_name_snapshot}
                            </Label>
                            <Label numberOfLines={1} style={{ fontSize: 10 }}>
                              {b.branch_name_snapshot} ·{" "}
                              {b.branch_timezone_snapshot}
                            </Label>
                          </Pressable>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            </Animated.ScrollView>
          </View>
        </ScrollView>
        {/* Time labels are fixed horizontally and track the vertical grid offset. */}
        <View pointerEvents="none" style={{position:"absolute",left:0,top:0,width:AXIS,height:HEADER,backgroundColor:colors.surface,borderRightWidth:1,borderBottomWidth:1,borderColor:colors.border}}/>
        <View pointerEvents="none" style={{position:"absolute",left:0,top:HEADER,bottom:0,width:AXIS,overflow:"hidden",backgroundColor:colors.surface,borderRightWidth:1,borderColor:colors.border}}>
          <Animated.View style={{height:24*HOUR,transform:[{translateY:Animated.multiply(scrollY,-1)}]}}>
            {Array.from({length:24},(_,h)=><Label key={h} style={{position:"absolute",top:h*HOUR-7,right:8,fontSize:10,lineHeight:14,color:colors["text-subtle"]}}>{new Intl.DateTimeFormat(locale,{hour:"numeric"}).format(new Date(2026,0,1,h))}</Label>)}
          </Animated.View>
        </View>
        </View>
      )}
      <SheetPresence>{selected && !restrictedRead ? (
        <Sheet
          title={t("Appointment details")}
          busy={busy}
          onClose={() => setSelected(null)}
        >
          {dismiss => <WorkerAppointmentCard
            beforeNavigate={dismiss}
            detailed
            org={org}
            readError={q.error || schedule.error ? errorText(q.error ?? schedule.error, t("Unable to load. Try again.")) : undefined}
            onRetry={() => { void q.refetch(); void schedule.refetch(); }}
            bookings={(q.data ?? []).filter((b) => {
              const chosen = q.data?.find((x) => x.id === selected);
              return b.id === selected || (!!chosen?.class_session_id && b.class_session_id === chosen.class_session_id);
            })}
          />}
        </Sheet>
      ) : null}</SheetPresence>
    </View>
  );
}
