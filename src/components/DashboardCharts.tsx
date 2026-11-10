import { useState } from "react";
import { View, Pressable, useWindowDimensions } from "react-native";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";
import { Label, Muted, Button } from "./ui";
import { SegmentedControl } from "./SegmentedControl";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
import { chartDomain, serviceMix, chartPointIndex } from "../lib/dashboard";
import type {
  DashboardAnalytics,
  DashboardAnalyticsPoint,
} from "../types/dashboard.types";

const definitions = [
  { key: "expected_cents", name: "Booked appointment value", color: "brand" },
  { key: "customer_payments_cents", name: "Customer payments", color: "info" },
  {
    key: "net_business_proceeds_cents",
    name: "Business earnings",
    color: "success",
  },
  { key: "refunded_cents", name: "Refunds sent", color: "danger" },
] as const;
export function IncomeTrendChart({
  series,
  currency,
  granularity,
}: {
  series: DashboardAnalyticsPoint[];
  currency: string;
  granularity: DashboardAnalytics["granularity"];
}) {
  const { fontScale } = useWindowDimensions();
  const { colors } = useTheme(),
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const [width, setWidth] = useState(0);
  const [view, setView] = useState("activity");
  const [visible, setVisible] = useState<string[]>(
    definitions.map((d) => d.key),
  );
  const [selection, setSelection] = useState<number | null>(null);
  const selected = Math.min(
    selection ?? Math.max(0, series.length - 1),
    series.length - 1,
  );
  const [details, setDetails] = useState(false);
  const money = (n: number, compact = false) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: compact ? 1 : 2,
    }).format(n / 100);
  const date = (value: string, detail = false) =>
    new Intl.DateTimeFormat(locale, {
      month: "short",
      ...(detail
        ? ({ year: "numeric", day: "numeric" } as const)
        : granularity === "month"
          ? ({ year: "2-digit" } as const)
          : {
              day: "numeric",
              ...(series[0]?.bucket_start.slice(0, 4) !==
              series.at(-1)?.bucket_start.slice(0, 4)
                ? ({ year: "2-digit" } as const)
                : {}),
            }),
      timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
  const lines =
    view === "cumulative"
      ? [
          {
            key: "cumulative_net_business_proceeds_cents" as const,
            name: "Business earnings",
            color: "success" as const,
          },
        ]
      : definitions.filter((d) => visible.includes(d.key));
  const domain = chartDomain(series.flatMap((p) => lines.map((d) => p[d.key])));
  const tickWidth = Math.max(
    ...[0, 1, 2, 3, 4].map(
      (i) =>
        money(domain.min + (i * (domain.max - domain.min)) / 4, true).length *
          6 +
        12,
    ),
  );
  const left = Math.min(width * 0.4, Math.max(62, tickWidth)),
    right = 12,
    top = 16,
    bottom = 218;
  const plot = Math.max(1, width - left - right);
  const x = (index: number) =>
    left +
    (series.length === 1
      ? plot / 2
      : (index * plot) / Math.max(1, series.length - 1));
  const y = (value: number) =>
    bottom -
    ((value - domain.min) / (domain.max - domain.min)) * (bottom - top);
  // A zero-valued series is valid data, including when other lines are hidden.
  const hasData = series.length > 0;
  if (!hasData) return <View style={{height: 288, alignItems: "center", justifyContent: "center"}}><Muted>{t("Financial activity will appear here.")}</Muted></View>;
  return (
    <View style={{ gap: 12, minWidth: 0 }}>
      <SegmentedControl
        label={t("Chart view")}
        value={view}
        onChange={setView}
        options={[
          { value: "activity", label: t("Activity") },
          { value: "cumulative", label: t("Cumulative") },
        ]}
      />
      {view === "activity" && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {definitions.map((d) => (
            <Pressable
              key={d.key}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: visible.includes(d.key) }}
              onPress={() =>
                setVisible((current) =>
                  current.includes(d.key)
                    ? current.length > 1
                      ? current.filter((k) => k !== d.key)
                      : current
                    : [...current, d.key],
                )
              }
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                minHeight: 44,
                padding: 8,
                borderRadius: 8,
                backgroundColor: visible.includes(d.key)
                  ? colors["surface-soft"]
                  : "transparent",
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: colors[d.color],
                }}
              />
              <Label style={{ fontSize: 12, flexShrink: 1 }}>{t(d.name)}</Label>
            </Pressable>
          ))}
        </View>
      )}
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ minWidth: 0 }}
      >
        {hasData && width > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              view === "activity"
                ? "Booking value and customer payment activity trend"
                : "Cumulative net business revenue in the selected range",
            )}
            onPress={(e) => {
              const index = chartPointIndex(
                e.nativeEvent.locationX ??
                  ("offsetX" in e.nativeEvent
                    ? Number(e.nativeEvent.offsetX)
                    : NaN),
                left,
                plot,
                series.length,
              );
              if (index !== null) setSelection(index);
            }}
          >
            <Svg width={width} height={248} pointerEvents="none">
              {[0, 1, 2, 3, 4].map((i) => {
                const value = domain.min + (i * (domain.max - domain.min)) / 4;
                return (
                  <ViewlessTick
                    key={i}
                    y={y(value)}
                    left={left}
                    width={width - right}
                    label={money(value, true)}
                    color={colors["text-subtle"]}
                    border={colors.border}
                  />
                );
              })}
              {lines.map((d) => (
                <Polyline
                  key={d.key}
                  points={series
                    .map((p, i) => `${x(i)},${y(p[d.key])}`)
                    .join(" ")}
                  stroke={colors[d.color]}
                  strokeWidth={2.5}
                  strokeDasharray={
                    d.key === "expected_cents" ? "6 4" : undefined
                  }
                  fill="none"
                />
              ))}
              {series[selected] && (
                <Line
                  x1={x(selected)}
                  x2={x(selected)}
                  y1={top}
                  y2={bottom}
                  stroke={colors.border}
                />
              )}
              {series[selected] &&
                lines.map((d) => (
                  <Circle
                    key={d.key}
                    cx={x(selected)}
                    cy={y(series[selected][d.key])}
                    r={4}
                    fill={colors[d.color]}
                  />
                ))}
              {Array.from(
                new Set([
                  0,
                  ...(width > 400 && series.length > 2
                    ? [Math.floor((series.length - 1) / 2)]
                    : []),
                  series.length - 1,
                ]),
              )
                .filter((i) => i >= 0)
                .map((i) => (
                  <SvgText
                    fontFamily={fonts.regular}
                    key={i}
                    x={x(i)}
                    y={240}
                    textAnchor={i === 0 ? "start" : "end"}
                    fontSize={11}
                    fill={colors["text-subtle"]}
                  >
                    {date(series[i].bucket_start)}
                  </SvgText>
                ))}
            </Svg>
          </Pressable>
        ) : (
          <View style={{ minHeight: 248, justifyContent: "center" }}>
            <Muted>{t("Financial activity will appear here.")}</Muted>
          </View>
        )}
      </View>
      {series[selected] && (
        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Button
              variant="outline"
              label={t("Previous")}
              disabled={selected <= 0}
              onPress={() => setSelection(selected - 1)}
            />
            <Label style={{ flex: fontScale > 1.4 ? undefined : 1, width: fontScale > 1.4 ? "100%" : undefined, minWidth: 70, textAlign: "center" }}>
              {date(series[selected].bucket_start, true)}
            </Label>
            <Button
              variant="outline"
              label={t("Next")}
              disabled={selected >= series.length - 1}
              onPress={() => setSelection(selected + 1)}
            />
          </View>
          {lines.map((d) => (
            <View
              key={d.key}
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <Label
                style={{ fontSize: 12, color: colors[d.color], flexShrink: 1 }}
              >
                {t(d.name)}
              </Label>
              <Label style={{ fontFamily: fonts.semibold }}>
                {money(series[selected][d.key])}
              </Label>
            </View>
          ))}
        </View>
      )}
      <Button
        variant="ghost"
        label={t(details ? "Hide data" : "View data")}
        onPress={() => setDetails(!details)}
      />
      {details && <View>
        {series.map((point) => (
          <View key={point.bucket_start} style={{ borderTopWidth: 1, borderColor: colors.border, paddingVertical: 12, gap: 8 }}>
            <Label style={{ fontSize: 12, fontFamily: fonts.semibold }}>{date(point.bucket_start, true)}</Label>
            {lines.map(line => (
              <View key={line.key} style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
                <Muted style={{ fontSize: 12, flexShrink: 1 }}>{t(line.name)}</Muted>
                <Label style={{ fontSize: 12, fontFamily: fonts.medium }}>{money(point[line.key])}</Label>
              </View>
            ))}
          </View>
        ))}
        <Button variant="ghost" label={t("Hide data")} onPress={() => setDetails(false)} />
      </View>}
    </View>
  );
}
function ViewlessTick({
  y,
  left,
  width,
  label,
  color,
  border,
}: {
  y: number;
  left: number;
  width: number;
  label: string;
  color: string;
  border: string;
}) {
  return (
    <>
      <Line
        x1={left}
        x2={width}
        y1={y}
        y2={y}
        stroke={border}
        strokeDasharray="3 5"
      />
      <SvgText
        fontFamily={fonts.regular}
        x={left - 8}
        y={y + 4}
        textAnchor="end"
        fontSize={10}
        fill={color}
      >
        {label}
      </SvgText>
    </>
  );
}
export function ServiceMixChart({
  services,
}: {
  services: DashboardAnalytics["services"];
}) {
  const { colors } = useTheme(),
    t = useT();
  const { rows, total } = serviceMix(services);
  const palette = [
    colors.brand,
    colors.info,
    colors.success,
    colors.warning,
    colors.danger,
    colors["text-subtle"],
  ];
  return (
    <View style={{ gap: 16 }}>
      {!total ? (
        <Muted>{t("Service usage will appear here.")}</Muted>
      ) : (
        <>
          <View
            style={{ alignItems: "center" }}
            accessible
            accessibilityRole="image"
            accessibilityLabel={t("Service mix for {{count}} bookings", {
              count: total,
            })}
          >
            <Svg width={200} height={200}>
              {rows.map((r, i) => {
                const start =
                  (rows.slice(0, i).reduce((sum, row) => sum + row.value, 0) /
                    total) *
                  100;
                return (
                  <Circle
                    key={r.id}
                    cx={100}
                    cy={100}
                    r={68}
                    stroke={palette[i]}
                    strokeWidth={24}
                    fill="none"
                    strokeDasharray={`${(r.value / total) * 427.2566} 427.2566`}
                    strokeDashoffset={(-start / 100) * 427.2566}
                    transform="rotate(-90 100 100)"
                  />
                );
              })}
              <SvgText
                fontFamily={fonts.regular}
                x={100}
                y={99}
                textAnchor="middle"
                fontSize={24}
                fill={colors.text}
              >
                {total}
              </SvgText>
              <SvgText
                fontFamily={fonts.regular}
                x={100}
                y={120}
                textAnchor="middle"
                fontSize={12}
                fill={colors["text-muted"]}
              >
                {t("Bookings")}
              </SvgText>
            </Svg>
          </View>
          {rows.map((r, i) => (
            <View
              key={r.id}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  backgroundColor: palette[i],
                }}
              />
              <Label style={{ flex: 1, fontSize: 12 }}>
                {r.other ? t("Other") : r.name}
              </Label>
              <Label style={{ fontSize: 12 }}>
                {r.value} · {Math.round((r.value / total) * 100)}%
              </Label>
            </View>
          ))}
        </>
      )}
    </View>
  );
}
