import { useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  Linking,
  Animated,
  ScrollView,
} from "react-native";
import {
  BookOpen,
  CalendarDays,
  CreditCard,
  Scissors,
  MapPin,
  Users,
  UserRound,
  Bell,
  Repeat,
  ShieldCheck,
  SlidersHorizontal,
  ListChecks,
  BadgeCheck,
  Landmark,
  Puzzle,
} from "lucide-react-native";
import { OrganizationGate } from "../components/OrganizationGate";
import { Screen, Label, Muted } from "../components/ui";
import { PageHeader } from "../components/PageElements";
import { SearchBar } from "../components/ListControls";
import content from "../design/helpContent.json";
import { useT } from "../lib/i18n";
import { fonts, useTheme } from "../design/theme";
const icons: Record<string, typeof BookOpen> = {
  BookOpen,
  CalendarDays,
  CreditCard,
  Scissors,
  MapPin,
  Users,
  UserRound,
  Bell,
  Repeat,
  ShieldCheck,
  SlidersHorizontal,
  ListChecks,
  BadgeCheck,
  Landmark,
  Puzzle,
};
// Keep the full translated sentence intact; emphasize only phrases present in it.
function DocumentationText({ paragraph }: { paragraph: { text: string; emphasis?: string[] } }) {
  const t = useT();
  const { colors } = useTheme();
  const text = t(paragraph.text);
  const phrases = (paragraph.emphasis ?? []).flatMap((phrase) => [t(`docs.emphasis.${phrase}`), t(phrase), phrase]).filter(Boolean);
  const parts: { text: string; bold: boolean }[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const next = phrases.map((phrase) => ({ phrase, index: text.indexOf(phrase, cursor) }))
      .filter(({ index }) => index >= 0)
      .sort((a, b) => a.index - b.index || b.phrase.length - a.phrase.length)[0];
    if (!next) { parts.push({ text: text.slice(cursor), bold: false }); break; }
    if (next.index > cursor) parts.push({ text: text.slice(cursor, next.index), bold: false });
    parts.push({ text: next.phrase, bold: true });
    cursor = next.index + next.phrase.length;
  }
  return <>{parts.map((part, index) => part.bold
    ? <Text key={index} style={{ fontFamily: fonts.semibold, color: colors.text }}>{part.text}</Text>
    : part.text)}</>;
}
export default function Page() {
  return (
    <OrganizationGate permissions={[]}>
      <Documentation />
    </OrganizationGate>
  );
}
function Documentation() {
  const t = useT(),
    { colors } = useTheme(),
    { width, height } = useWindowDimensions();
  const [scrollY] = useState(() => new Animated.Value(0));
  const [navTop, setNavTop] = useState(0);
  const { section } = useLocalSearchParams<{ section?: string }>();
  const [search, setSearch] = useState(""),
    [active, setActive] = useState(section ?? content[0].id),
    [linkError, setLinkError] = useState(""),
    [scrollTarget, setScrollTarget] = useState<{ y: number; key: number }>();
  const positions = useRef<Record<string, number>>({}),
    top = useRef(0),
    initialScroll = useRef(false);
  const pendingTopic = useRef<string | null>(null);
  const items = content.filter((item) =>
    [
      t(item.title),
      t(item.summary),
      item.keywords,
      ...item.paragraphs.map((p) => t(p.text)),
    ]
      .join(" ")
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase()),
  );
  return (
    <Screen
      scrollTarget={scrollTarget}
      onScroll={(event) => scrollY.setValue(event.nativeEvent.contentOffset.y)}
    >
      <PageHeader
        title={t("Documentation")}
        description={t(
          "A plain-language guide to what each part of the platform does.",
        )}
      />
      <View style={{ width: "100%", maxWidth: 384 }}>
        <SearchBar
          autoSearch
          label={t("Search topics…")}
          value={search}
          onChange={setSearch}
          onClear={() => setSearch("")}
          onSearch={() => {}}
        />
      </View>
      {linkError ? <Muted accessibilityRole="alert">{linkError}</Muted> : null}
      <View
        onLayout={(e) => {
          top.current = e.nativeEvent.layout.y;
          setNavTop(e.nativeEvent.layout.y);
        }}
        style={{ flexDirection: width >= 1024 ? "row" : "column", gap: 24 }}
      >
        {width >= 1024 ? (
          <Animated.View
            style={{
              width: 224,
              alignSelf: "flex-start",
              transform: [
                {
                  translateY: scrollY.interpolate({
                    inputRange: [
                      0,
                      Math.max(1, navTop),
                      Math.max(1, navTop) + 100000,
                    ],
                    outputRange: [0, 0, 100000],
                    extrapolateLeft: "clamp",
                  }),
                },
              ],
            }}
          >
            <ScrollView
              nestedScrollEnabled
              style={{ maxHeight: Math.max(320, height - 200) }}
              contentContainerStyle={{ gap: 2 }}
            >
              {content.map((item) => {
                const Icon = icons[item.icon] ?? BookOpen;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active === item.id }}
                    onPress={() => {
                      setActive(item.id);
                      if (search) {
                        pendingTopic.current = item.id;
                        setSearch("");
                      } else
                        setScrollTarget({
                          y: top.current + (positions.current[item.id] ?? 0),
                          key: Date.now(),
                        });
                    }}
                    style={{
                      flexDirection: "row",
                      gap: 10,
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor:
                        active === item.id
                          ? colors["brand-subtle"]
                          : "transparent",
                    }}
                  >
                    <Icon size={16} color={colors["text-muted"]} />
                    <Label style={{ flex: 1, fontFamily: fonts.medium }}>
                      {t(item.title)}
                    </Label>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0, gap: 16 }}>
          {!items.length ? (
            <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, padding: 32 }}><Muted style={{ textAlign: "center" }}>{t('No topics match "{{query}}".', {query: search})}</Muted></View>
          ) : (
            items.map((item, index) => {
              const Icon = icons[item.icon] ?? BookOpen;
              return (
                <View
                  key={item.id}
                  onLayout={(e) => {
                    positions.current[item.id] = e.nativeEvent.layout.y;
                    if (
                      pendingTopic.current === item.id ||
                      (!initialScroll.current && section === item.id)
                    ) {
                      initialScroll.current = true;
                      pendingTopic.current = null;
                      setScrollTarget({
                        y: top.current + e.nativeEvent.layout.y,
                        key: Date.now(),
                      });
                    }
                  }}
                  style={{
                    gap: 16,
                    paddingVertical: index ? 24 : 0,
                    paddingBottom: 24,
                    borderBottomWidth: index < items.length - 1 ? 1 : 0,
                    borderColor: colors.border,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      gap: 12,
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 12,
                        backgroundColor: colors["brand-subtle"],
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon size={18} color={colors.brand} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Label
                        accessibilityRole="header"
                        style={{ fontFamily: fonts.bold, fontSize: 16 }}
                      >
                        {t(item.title)}
                      </Label>
                      <Muted style={{ fontSize: 12, lineHeight: 18 }}>
                        {t(item.summary)}
                      </Muted>
                    </View>
                  </View>
                  {item.paragraphs.map((p, i) =>
                    p.heading ? (
                      <Label key={i} style={{ fontFamily: fonts.semibold }}>
                        {t(p.text)}
                      </Label>
                    ) : p.kind === "note" ? (
                      <View
                        key={i}
                        style={{
                          paddingHorizontal: 16,
                          paddingVertical: 12,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: colors.border,
                          backgroundColor: colors["surface-muted"],
                        }}
                      >
                        <Muted><DocumentationText paragraph={p} /></Muted>
                      </View>
                    ) : p.kind === "link" ? (
                      <Pressable
                        key={i}
                        accessibilityRole="link"
                        onPress={() =>
                          void Linking.openURL(p.href).catch(() =>
                            setLinkError(t("Unable to open this link.")),
                          )
                        }
                      >
                        <Label style={{ color: colors.brand }}>
                          {t(p.text)}
                        </Label>
                      </Pressable>
                    ) : p.kind === "bullet" || p.kind === "numbered" ? (
                      <View key={i} style={{ flexDirection: "row", gap: 8 }}>
                        <Muted style={{ minWidth: 20, textAlign: "right" }}>{p.kind === "numbered" ? `${p.ordinal}.` : "•"}</Muted>
                        <Muted style={{ flex: 1 }}><DocumentationText paragraph={p} /></Muted>
                      </View>
                    ) : (
                      <Muted key={i}><DocumentationText paragraph={p} /></Muted>
                    ),
                  )}
                </View>
              );
            })
          )}
        </View>
      </View>
    </Screen>
  );
}
