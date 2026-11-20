import { NotificationPreview } from "./NotificationPreview";
import { useNotificationPreview } from "../hooks/useNotificationPreview";
import { useAttentionItems } from "../hooks/useAttentionItems";
import { requestLeave } from "../lib/unsavedChanges";
import { WorkspaceSelector } from "./WorkspaceSelector";
import { useOverlayMotion, motion } from "../design/motion";
import { useRef, useState } from "react";
import { UserAvatar } from "./UserAvatar";
import {
  Modal,
  Animated,
  Pressable,
  View,
  ScrollView,
  TextInput,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname, type Href } from "expo-router";
import { SvgXml } from "react-native-svg";
import {
  Menu,
  Settings,
  BookOpen,
  BriefcaseBusiness,
  Inbox,
  CalendarX2,
  FileCheck2,
  Tags,
  ShieldCheck,
  X,
  Bell,
  Sun,
  Moon,
  Languages,
  Search,
  LayoutDashboard,
  CalendarDays,
  UsersRound,
  MapPin,
  Scissors,
  UserRound,
  Users,
  Receipt,
  ChartNoAxesCombined,
  LogOut,
  Check,
} from "lucide-react-native";
import { fonts, useTheme } from "../design/theme";
import { logoXml } from "../design/logo";
import { Label } from "./ui";
import { useT } from "../lib/i18n";
import { useSession, signOut, errorText } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { usePreferences, type Locale } from "../lib/preferences";
import { visibleWorkspaceGroups } from "../navigation/workspace";
const icons = {
  help: BookOpen,
  briefcase: BriefcaseBusiness,
  inbox: Inbox,
  closure: CalendarX2,
  intake: FileCheck2,
  tags: Tags,
  shield: ShieldCheck,
  dashboard: LayoutDashboard,
  calendar: CalendarDays,
  classes: UsersRound,
  branch: MapPin,
  service: Scissors,
  customer: UserRound,
  team: Users,
  receipt: Receipt,
  chart: ChartNoAxesCombined,
};
export function WorkspaceHeader({ title }: { title: string }) {
  const { colors, dark } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const stackedHeader = fontScale > 1.4 && width < 640 * fontScale;
  const [headerHeight, setHeaderHeight] = useState(60);
  const [languageRight, setLanguageRight] = useState(12);
  const signingOut = useRef(false);
  const path = usePathname();
  const recordKind = /^\/record\/(services|customers|branches|workers)\//.exec(
    path,
  )?.[1];
  const pageTitle = recordKind
    ? ({
        services: "Service",
        customers: "Customer",
        branches: "Branch",
        workers: "Worker",
      }[recordKind] ?? title)
    : /^\/branch\/edit\/[^/]+\/?$/.test(path)
      ? "Branch"
      : title;
  const user = useSession((s) => s.user);
  const org = useOrganization((s) => s.organization);
  const notifications = useNotificationPreview();
  const attention = useAttentionItems();
  const notificationCount =
    (notifications.data?.unread_count ?? 0) +
    (attention.enabled ? (attention.data?.total ?? 0) : 0);
  const access = useOrganization();
  const selected = access.mode === "worker" ? access.workerOrganization : org;
  const preferences = usePreferences();
  const [panel, setPanel] = useState<
    "menu" | "language" | "account" | "notifications" | null
  >(null);
  const dropdown = panel === "language" || panel === "notifications";
  const overlay = useOverlayMotion(
    panel === "menu" ? "drawer" : dropdown ? "dropdown" : "popover",
  );
  const drawerWidth = Math.min(288 * Math.max(1, fontScale), width * 0.86);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const workspace = !!user && !!selected && !user.legal?.acceptance_required;
  const dismiss = (after?: () => void) => {
    overlay.exit(() => {
      setPanel(null);
      setSearch("");
      setError("");
      after?.();
    });
  };
  const close = () => dismiss();
  function openPanel(value: "menu" | "language" | "account" | "notifications") {
    // Do not interrupt an outgoing modal with a second header tap.
    if (panel !== null) return;
    overlay.prepare();
    setPanel(value);
    if (value === "notifications") {
      void notifications.refetch();
      if (attention.enabled) void attention.refetch();
    }
  }
  function go(href: Href) {
    dismiss(() => requestLeave(() => router.replace(href)));
  }
  const active = (href: string) =>
    path === href ||
    (href === "/bookings" && path.startsWith("/booking/")) ||
    (href === "/classes" && path.startsWith("/class/")) ||
    path.startsWith(`/record/${href.slice(1)}/`);
  const availableGroups =
    access.mode === "worker"
      ? [
          {
            label: "Workspace",
            items: [
              { path: "/my-day", label: "My day", icon: "briefcase" },
              { path: "/my-calendar", label: "Calendar", icon: "calendar" },
            ],
          },
        ]
      : org
        ? visibleWorkspaceGroups(org)
        : [];
  const groups = availableGroups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) =>
        `${t(i.label)} ${t(g.label)}`
          .toLocaleLowerCase()
          .includes(search.trim().toLocaleLowerCase()),
      ),
    }))
    .filter((g) => g.items.length);
  const showOrgSettings =
    access.mode === "management" &&
    !!org &&
    permits(org, ["MANAGE_ORG_SETTINGS"], true) &&
    t("Organization settings")
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase());
  const iconButton = {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };
  const popoverWidth = Math.min(
    (panel === "notifications" ? 384 : panel === "language" ? 176 : 224) *
      Math.max(1, fontScale),
    width - insets.left - insets.right - 24,
  );
  const popoverRight = Math.max(
    insets.right + 12,
    Math.min(
      panel === "language" ? languageRight : insets.right + 12,
      width - insets.left - 12 - popoverWidth,
    ),
  );
  // Keep short landscape screens usable when large text expands the header.
  const popoverTop = Math.min(
    insets.top + headerHeight + 8,
    Math.max(insets.top + 12, height - insets.bottom - 12 - 240 * Math.max(1, fontScale)),
  );
  const showAccountDetails = width >= 640 * Math.max(1, fontScale);
  const dividerColor = dark ? "#1e293b" : "#f3f4f6";
  const menuItemStyle = {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  };
  return (
    <View
      style={{
        paddingTop: insets.top,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View
        onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
        style={{
          minHeight: 60,
          flexWrap: stackedHeader ? "wrap" : "nowrap",
          paddingBottom: stackedHeader ? 8 : 0,
          paddingLeft: Math.max(12, insets.left),
          paddingRight: Math.max(12, insets.right),
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
        }}
      >
        {stackedHeader && (<View style={{ width: "100%", minWidth: 0, paddingTop: 8 }}>
          <Label
            numberOfLines={undefined}
            style={{ fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 }}
          >
            {t(pageTitle)}
          </Label>
          {workspace ? (
            <Label
              numberOfLines={undefined}
              style={{
                fontSize: 10,
                lineHeight: 15,
                color: colors["text-subtle"],
              }}
            >
              {selected?.company_name}
            </Label>
          ) : null}
        </View>)}
        {workspace ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Open navigation")}
            onPress={() => openPanel("menu")}
            style={iconButton}
          >
            <Menu size={22} color={colors["text-muted"]} />
          </Pressable>
        ) : null}
        {!stackedHeader && (<View style={{ flex: 1, minWidth: 0 }}>
          <Label
            numberOfLines={2}
            style={{ fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 }}
          >
            {t(pageTitle)}
          </Label>
          {workspace ? (
            <Label
              numberOfLines={1}
              style={{
                fontSize: 10,
                lineHeight: 15,
                color: colors["text-subtle"],
              }}
            >
              {selected?.company_name}
            </Label>
          ) : null}
        </View>)}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Language")}
          onPress={() => openPanel("language")}
          onLayout={(event) => {
            const layout = event.nativeEvent.layout;
            setLanguageRight(width - layout.x - layout.width);
          }}
          accessibilityState={{ expanded: panel === "language" }}
          style={({ pressed }) => ({
            ...iconButton,
            width: undefined,
            minWidth: 40,
            flexDirection: "row",
            gap: 8,
            paddingHorizontal: 8,
            backgroundColor:
              pressed || panel === "language"
                ? colors["surface-soft"]
                : "transparent",
          })}
        >
          <Languages size={20} color={colors["text-muted"]} />
          <Label
            style={{
              fontSize: 10,
              lineHeight: 15,
              fontFamily: fonts.bold,
              color: colors["text-muted"],
            }}
          >
            {preferences.locale.toUpperCase()}
          </Label>
        </Pressable>
        {user && !user.legal?.acceptance_required ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Notifications")}
            accessibilityValue={{ text: String(notificationCount) }}
            onPress={() => openPanel("notifications")}
            accessibilityState={{ expanded: panel === "notifications" }}
            style={iconButton}
          >
            <Bell size={20} color={colors["text-muted"]} />
            {notificationCount > 0 ? (
              <View
                style={{
                  position: "absolute",
                  top: 2,
                  right: 0,
                  minWidth: 16,
                  minHeight: 16,
                  paddingHorizontal: 4,
                  borderRadius: 10,
                  backgroundColor: colors.brand,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Label
                  style={{
                    fontSize: 10,
                    lineHeight: 14,
                    fontFamily: fonts.bold,
                    color: "#ffffff",
                  }}
                >
                  {notificationCount > 99 ? "99+" : notificationCount}
                </Label>
              </View>
            ) : null}
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(dark ? "Light" : "Dark")}
          onPress={() => preferences.setMode(dark ? "light" : "dark")}
          style={iconButton}
        >
          {dark ? (
            <Sun size={20} color={colors["text-muted"]} />
          ) : (
            <Moon size={20} color={colors["text-muted"]} />
          )}
        </Pressable>
        {user ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Account settings")}
            accessibilityState={{
              expanded: panel === "account",
              disabled: busy,
            }}
            disabled={busy}
            onPress={() => openPanel("account")}
            style={({ pressed }) => ({
              minHeight: 44,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingLeft: 6,
              paddingRight: showAccountDetails ? 12 : 6,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor:
                pressed || panel === "account"
                  ? colors["surface-soft"]
                  : "transparent",
            })}
          >
            <UserAvatar user={user} size={32} />
            {showAccountDetails ? (
              <View style={{ maxWidth: 140 }}>
                <Label
                  numberOfLines={1}
                  style={{
                    fontSize: 13,
                    lineHeight: 18,
                    fontFamily: fonts.semibold,
                  }}
                >
                  {user.first_name} {user.last_name}
                </Label>
                {user.email ? (
                  <Label
                    numberOfLines={1}
                    style={{
                      fontSize: 11,
                      lineHeight: 16,
                      color: colors["text-subtle"],
                    }}
                  >
                    {user.email}
                  </Label>
                ) : null}
              </View>
            ) : null}
          </Pressable>
        ) : null}
      </View>
      <Modal
        supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]}
        visible={panel !== null}
        transparent
        animationType="none"
        onShow={overlay.enter}
        onRequestClose={close}
      >
        <View pointerEvents={overlay.isClosing ? "none" : "auto"} accessibilityElementsHidden={overlay.isClosing} style={{ flex: 1, flexDirection: "row" }}>
          <Animated.View
            style={{
              position: "absolute",
              inset: 0,
              opacity: overlay.progress,
            }}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Close")}
              onPress={close}
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor:
                  panel === "menu" ? "rgba(0,0,0,0.4)" : "transparent",
              }}
            />
          </Animated.View>
          <Animated.View
            accessibilityViewIsModal
            style={[
              {
                width: drawerWidth,
                backgroundColor: dark ? "#0f172a" : "#ffffff",
                paddingTop: insets.top,
                paddingBottom: insets.bottom,
                paddingLeft: panel === "menu" ? insets.left : 0,
                borderRightWidth: 1,
                borderColor: colors.border,
              },
              panel === "menu"
                ? {
                    transform: [
                      {
                        translateX: overlay.progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-drawerWidth, 0],
                        }),
                      },
                    ],
                  }
                : {
                    position: "absolute",
                    width: popoverWidth,
                    right: popoverRight,
                    top: popoverTop,
                    maxHeight: Math.max(
                      120,
                      height - insets.bottom - popoverTop - 12,
                    ),
                    paddingTop: 0,
                    paddingBottom: 0,
                    borderWidth: 1,
                    borderRadius: 12,
                    overflow: "hidden",
                    opacity: overlay.progress,
                    transform: [
                      {
                        translateY: overlay.progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [
                            dropdown ? -4 : motion.popoverOffset,
                            0,
                          ],
                        }),
                      },
                      {
                        scale: overlay.progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [dropdown ? 0.96 : 0.95, 1],
                        }),
                      },
                    ],
                  },
            ]}
          >
            {panel === "menu" ? (
              <View
                style={{
                  height: 60,
                  paddingHorizontal: 20,
                  borderBottomWidth: 1,
                  borderColor: colors.border,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <SvgXml xml={logoXml} width={28} height={28} />
                <Label
                  style={{ fontSize: 18, fontFamily: fonts.bold, flex: 1 }}
                >
                  Dation
                </Label>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("Close")}
                  onPress={close}
                  style={iconButton}
                >
                  <X size={20} color={colors["text-muted"]} />
                </Pressable>
              </View>
            ) : null}
            {panel === "menu" ? <ScrollView style={{ flex: 1, minHeight: 0 }} keyboardShouldPersistTaps="handled">
            {panel === "menu" && selected ? (
              <>
                <WorkspaceSelector
                  onSettings={() => go("/organization-settings")}
                  onCreate={() => go("/create-organization")}
                  onChoose={(candidate) =>
                    dismiss(() =>
                      requestLeave(() => {
                        if ("worker_id" in candidate)
                          access.selectWorker(candidate);
                        else access.select(candidate);
                        router.replace("/home");
                      }),
                    )
                  }
                  onMode={(mode) =>
                    dismiss(() =>
                      requestLeave(() => {
                        if (mode === "management")
                          access.select(
                            access.organizations.find(
                              (o) => o.id === selected.id,
                            ) ??
                              access.organization ??
                              access.organizations[0],
                          );
                        else
                          access.selectWorker(
                            access.workerOrganizations.find(
                              (o) => o.id === selected.id,
                            ) ??
                              access.workerOrganization ??
                              access.workerOrganizations[0],
                          );
                        router.replace("/home");
                      }),
                    )
                  }
                />
                {access.mode === "management" ? (
                  <View
                    style={{
                      marginHorizontal: 12,
                      marginBottom: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      paddingHorizontal: 10,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 10,
                    }}
                  >
                    <Search size={16} color={colors["text-subtle"]} />
                    <TextInput
                      accessibilityLabel={t("Find a page")}
                      placeholder={t("Find a page")}
                      placeholderTextColor={colors["text-subtle"]}
                      value={search}
                      onChangeText={setSearch}
                      style={{
                        flex: 1,
                        minHeight: 40,
                        color: colors.text,
                        fontFamily: fonts.regular,
                        fontSize: 13,
                      }}
                    />
                  </View>
                ) : null}
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingBottom: 16,
                    gap: 12,
                  }}
                >
                  {groups.map((g) => (
                    <View key={g.label} style={{ gap: 4 }}>
                      <Label
                        style={{
                          paddingHorizontal: 12,
                          fontSize: 10,
                          lineHeight: 20,
                          fontFamily: fonts.semibold,
                          letterSpacing: 1,
                          color: colors["text-subtle"],
                        }}
                      >
                        {t(g.label).toUpperCase()}
                      </Label>
                      {g.items.map((item) => {
                        const Icon = icons[item.icon as keyof typeof icons];
                        const selected = active(item.path);
                        return (
                          <Pressable
                            key={item.path}
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                            onPress={() => go(item.path as Href)}
                            style={({ pressed }) => ({
                              minHeight: 44,
                              paddingHorizontal: 12,
                              paddingVertical: 8,
                              transform: [{ translateX: selected ? 4 : 0 }],
                              borderRadius: 12,
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 12,
                              backgroundColor: selected
                                ? dark
                                  ? "#1e293b"
                                  : "#f3f4f6"
                                : pressed
                                  ? colors["surface-hover"]
                                  : "transparent",
                            })}
                          >
                            <Icon
                              size={16}
                              color={
                                selected ? colors.text : colors["text-muted"]
                              }
                            />
                            <Label
                              style={{
                                flex: 1,
                                minWidth: 0,
                                fontSize: 14,
                                fontFamily: selected
                                  ? fonts.semibold
                                  : fonts.medium,
                                color: selected
                                  ? colors.text
                                  : colors["text-muted"],
                              }}
                            >
                              {t(item.label)}
                            </Label>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                  {!groups.length && !showOrgSettings ? (
                    <Label style={{ padding: 12, color: colors["text-muted"] }}>
                      {t("No results found.")}
                    </Label>
                  ) : null}
                  {showOrgSettings && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => go("/organization-settings")}
                        style={{
                          minHeight: 44,
                          padding: 12,
                          marginTop: 12,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 12,
                          borderTopWidth: 1,
                          borderColor: colors.border,
                        }}
                      >
                        <Settings size={16} color={colors["text-muted"]} />
                        <Label
                          style={{ flex: 1, minWidth: 0, fontSize: 14, color: colors["text-muted"] }}
                        >
                          {t("Organization settings")}
                        </Label>
                      </Pressable>
                    )}
                </View>
              </>
            ) : null}
            {panel === "menu" ? (
              <View
                style={{
                  borderTopWidth: 1,
                  borderColor: colors.border,
                  padding: 12,
                  gap: 4,
                  alignItems: "stretch",
                }}
              >
                {(["terms", "privacy"] as const).map((kind) => (
                  <Pressable
                    key={kind}
                    accessibilityRole="link"
                    style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 4 }}
                    onPress={() =>
                      go({
                        pathname: "/legal/[document]",
                        params: { document: kind },
                      })
                    }
                  >
                    <Label
                      style={{ fontSize: 11, color: colors["text-muted"], textAlign: "center", flexShrink: 1 }}
                    >
                      {t(kind === "terms" ? "Terms of Use" : "Privacy Policy")}
                    </Label>
                  </Pressable>
                ))}
              </View>
            ) : null}
            </ScrollView> : null}
            {panel === "notifications" &&
            user &&
            !user.legal?.acceptance_required ? (
              <NotificationPreview
                key={user.id}
                onClose={close}
                onNavigate={(action) => dismiss(() => requestLeave(action))}
              />
            ) : null}
            {panel === "language" ? (
              <ScrollView contentContainerStyle={{ padding: 4 }}>
                <Label
                  style={{
                    fontFamily: fonts.bold,
                    fontSize: 10,
                    lineHeight: 15,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    color: colors["text-subtle"],
                  }}
                >
                  {t("Language")}
                </Label>
                {(
                  [
                    ["en", "English"],
                    ["es", "Español"],
                    ["ru", "Русский"],
                  ] as [Locale, string][]
                ).map(([locale, label]) => (
                  <Pressable
                    key={locale}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: preferences.locale === locale,
                    }}
                    onPress={() => {
                      preferences.setLocale(locale);
                      close();
                    }}
                    style={({ pressed }) => ({
                      ...menuItemStyle,
                      borderRadius: 8,
                      backgroundColor: pressed
                        ? colors["surface-soft"]
                        : "transparent",
                    })}
                  >
                    <Label style={{ flex: 1 }}>{label}</Label>
                    {preferences.locale === locale ? (
                      <Check size={16} color={colors.brand} />
                    ) : null}
                  </Pressable>
                ))}
              </ScrollView>
            ) : null}
            {panel === "account" && user ? (
              <ScrollView>
                <View
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderColor: dividerColor,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <UserAvatar user={user} size={36} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Label
                      numberOfLines={1}
                      style={{ fontFamily: fonts.semibold }}
                    >
                      {user.first_name} {user.last_name}
                    </Label>
                    {user.email ? (
                      <Label
                        numberOfLines={1}
                        style={{
                          fontSize: 11,
                          lineHeight: 16,
                          color: colors["text-subtle"],
                        }}
                      >
                        {user.email}
                      </Label>
                    ) : null}
                  </View>
                </View>
                <View style={{ padding: 4 }}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => go("/profile")}
                    style={({ pressed }) => ({
                      ...menuItemStyle,
                      backgroundColor: pressed
                        ? colors["surface-soft"]
                        : "transparent",
                    })}
                  >
                    <Settings
                      size={16}
                      strokeWidth={1.5}
                      color={colors["text-subtle"]}
                    />
                    <Label
                      style={{ flexShrink: 1, color: colors["text-muted"] }}
                    >
                      {t("Account settings")}
                    </Label>
                  </Pressable>
                </View>
                <View
                  style={{
                    borderTopWidth: 1,
                    borderColor: dividerColor,
                    marginHorizontal: 12,
                    marginVertical: 4,
                  }}
                />
                <View style={{ padding: 4 }}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    accessibilityState={{ disabled: busy, busy }}
                    onPress={() => {
                      if (signingOut.current) return;
                      dismiss(() =>
                        requestLeave(async () => {
                          if (signingOut.current) return;
                          signingOut.current = true;
                          setBusy(true);
                          try {
                            await signOut();
                            router.replace("/login");
                          } catch (e) {
                            setError(
                              errorText(e, t("Unable to sign out. Try again.")),
                            );
                            overlay.prepare();
                            setPanel("account");
                          } finally {
                            signingOut.current = false;
                            setBusy(false);
                          }
                        }),
                      );
                    }}
                    style={({ pressed }) => ({
                      ...menuItemStyle,
                      backgroundColor: pressed
                        ? colors["danger-subtle"]
                        : "transparent",
                    })}
                  >
                    {busy ? (
                      <ActivityIndicator color={colors.danger} />
                    ) : (
                      <LogOut
                        size={16}
                        strokeWidth={1.5}
                        color={colors.danger}
                      />
                    )}
                    <Label style={{ color: colors.danger, flexShrink: 1 }}>
                      {t("Sign out")}
                    </Label>
                  </Pressable>
                </View>
                {error ? (
                  <Label
                    accessibilityRole="alert"
                    style={{ padding: 12, color: colors.danger }}
                  >
                    {error}
                  </Label>
                ) : null}
              </ScrollView>
            ) : null}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}
