import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import {
  ChevronRight,
  Search,
  CalendarDays,
  LayoutDashboard,
  Users,
  Scissors,
  Receipt,
  MapPin,
  Tags,
  Inbox,
  BookOpen,
  ShieldCheck,
  UserRound,
  UsersRound,
  CalendarX2,
  FileCheck2,
  ChartNoAxesCombined,
} from "lucide-react-native";
import { Screen, Title, Label, Muted, Card, styles } from "../components/ui";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
import modules from "../lib/modules.json";
const icons = {
  CalendarDays,
  LayoutDashboard,
  Users,
  Scissors,
  Receipt,
  MapPin,
  Tags,
  Inbox,
  BookOpen,
  ShieldCheck,
  UserRound,
  UsersRound,
  CalendarX2,
  FileCheck2,
  ChartNoAxesCombined,
};
export default function Workspace() {
  const { colors } = useTheme();
  const t = useT();
  const [search, setSearch] = useState("");
  const filtered = modules.filter((m) =>
    t(m.title).toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  );
  return (
    <Screen>
      <View style={styles.section}>
        <Title>{t("Your workspace")}</Title>
        <Muted>{t("Navigation preview · no live business data")}</Muted>
        <View
          style={[
            styles.row,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 14,
            },
          ]}
        >
          <Search size={19} color={colors["text-muted"]} />
          <TextInput
            accessibilityLabel={t("Find a page")}
            placeholder={t("Find a page")}
            placeholderTextColor={colors["text-subtle"]}
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              minHeight: 48,
              color: colors.text,
              fontFamily: fonts.regular,
              fontSize: 16,
            }}
          />
        </View>
      </View>
      {Array.from(new Set(filtered.map((m) => m.group))).map((group) => (
        <View key={group} style={styles.section}>
          <Label
            accessibilityRole="header"
            style={{
              color: colors["text-muted"],
              fontFamily: fonts.semibold,
              fontSize: 13,
            }}
          >
            {t(group)}
          </Label>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {filtered
              .filter((m) => m.group === group)
              .map((m, i) => {
                const Icon =
                  icons[m.icon as keyof typeof icons] ?? CalendarDays;
                return (
                  <Pressable
                    key={m.id}
                    accessibilityRole="button"
                    onPress={() =>
                      router.push({
                        pathname: "/module/[id]",
                        params: { id: m.id },
                      })
                    }
                    style={({ pressed }) => [
                      styles.row,
                      {
                        padding: 16,
                        minHeight: 60,
                        backgroundColor: pressed
                          ? colors["surface-hover"]
                          : colors.surface,
                        borderTopWidth: i ? 1 : 0,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View
                      style={{
                        padding: 9,
                        borderRadius: 12,
                        backgroundColor: colors["brand-subtle"],
                      }}
                    >
                      <Icon size={21} color={colors.brand} />
                    </View>
                    <Label style={{ flex: 1, fontFamily: fonts.medium }}>
                      {t(m.title)}
                    </Label>
                    <ChevronRight size={18} color={colors["text-subtle"]} />
                  </Pressable>
                );
              })}
          </Card>
        </View>
      ))}
      {!filtered.length ? (
        <Card>
          <Label>{t("No matching pages")}</Label>
          <Muted>{t("Try another search.")}</Muted>
        </Card>
      ) : null}
    </Screen>
  );
}
