import { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";
import { Button, Label, Muted } from "./ui";
import { useTheme } from "../design/theme";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
type Point = { day: string; offered: number; accepted: number };
export function RecoveryChart({ series }: { series: Point[] }) {
  const [width, setWidth] = useState(300),
    [selected, setSelected] = useState<string | null>(null),
    [table, setTable] = useState(false);
  const { colors } = useTheme(),
    t = useT(),
    locale = usePreferences((s) => s.locale);
  const maximum = Math.max(
    1,
    ...series.flatMap((p) => [p.offered, p.accepted]),
  );
  const step = Math.max(1, Math.ceil(maximum / 4)),
    max = step * 4,
    left = 36,
    plot = Math.max(1, width - left - 8),
    unit = plot / Math.max(1, series.length),
    bar = Math.min(24, unit * 0.36);
  const date = (day: string) =>
    new Intl.DateTimeFormat(locale, {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(day + "T12:00:00Z"));
  const point = series.find((p) => p.day === selected);
  return (
    <View
      style={{ gap: 12 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <Pressable
        accessibilityRole="image"
        accessibilityLabel={t("Offers and acceptances")}
        onPress={(event) => {
          const index = Math.max(
            0,
            Math.min(
              series.length - 1,
              Math.floor((event.nativeEvent.locationX - left) / unit),
            ),
          );
          setSelected(series[index]?.day ?? null);
        }}
      >
        <Svg width={width} height={256}>
          {Array.from({ length: 5 }, (_, i) => (
            <Line
              key={`line-${i}`}
              x1={left}
              x2={width - 8}
              y1={212 - i * 48}
              y2={212 - i * 48}
              stroke={colors.border}
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <SvgText
              key={`axis-${i}`}
              x={left - 8}
              y={216 - i * 48}
              textAnchor="end"
              fill={colors["text-muted"]}
              fontSize={11}
            >
              {i * step}
            </SvgText>
          ))}
          {series.map((p, i) => (
            <Rect
              key={`offered-${p.day}`}
              x={left + i * unit + unit / 2 - bar - 1}
              y={212 - (p.offered / max) * 192}
              height={(p.offered / max) * 192}
              width={bar}
              rx={3}
              fill="#818cf8"
            />
          ))}
          {series.map((p, i) => (
            <Rect
              key={`accepted-${p.day}`}
              x={left + i * unit + unit / 2 + 1}
              y={212 - (p.accepted / max) * 192}
              height={(p.accepted / max) * 192}
              width={bar}
              rx={3}
              fill="#10b981"
            />
          ))}
          {series
            .filter(
              (_, i) =>
                i %
                  Math.max(
                    1,
                    Math.ceil(
                      series.length / Math.max(2, Math.floor(plot / 76)),
                    ),
                  ) ===
                0,
            )
            .map((p) => {
              const i = series.indexOf(p);
              return (
                <SvgText
                  key={p.day}
                  x={left + (i + 0.5) * unit}
                  y={236}
                  textAnchor="middle"
                  fill={colors["text-muted"]}
                  fontSize={11}
                >
                  {date(p.day)}
                </SvgText>
              );
            })}
        </Svg>
      </Pressable>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <Label style={{ color: "#818cf8", fontSize: 12 }}>
          ■ {t("Offers created")}
        </Label>
        <Label style={{ color: "#10b981", fontSize: 12 }}>
          ■ {t("Offers accepted")}
        </Label>
      </View>
      {point ? (
        <View
          style={{
            padding: 12,
            gap: 4,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 12,
          }}
        >
          <Label>{date(point.day)}</Label>
          <Muted>
            {t("Offers created")}: {point.offered} · {t("Offers accepted")}:{" "}
            {point.accepted}
          </Muted>
        </View>
      ) : null}
      <Button
        variant="ghost"
        label={t(table ? "Hide data" : "View data")}
        onPress={() => setTable(!table)}
      />
      {table
        ? series.map((p) => (
            <View
              key={p.day}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <Label>{date(p.day)}</Label>
              <Muted>
                {t("Offers created")}: {p.offered} · {t("Offers accepted")}:{" "}
                {p.accepted}
              </Muted>
            </View>
          ))
        : null}
    </View>
  );
}
