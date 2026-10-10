import { humanizeRole } from "../lib/team/model";
import { useOverlayMotion } from "../design/motion";
import { useState, useEffect } from "react";
import { View, Image, Pressable, ScrollView, Animated } from "react-native";
import { ChevronDown, Check, Settings, Plus } from "lucide-react-native";
import { WorkspaceModeSwitch } from "./WorkspaceModeSwitch";
import { Label } from "./ui";
import {
  useOrganization,
  permits,
  type Organization,
  type WorkerOrganization,
} from "../lib/organizations";
import { useTheme, fonts } from "../design/theme";
import { useT } from "../lib/i18n";
type Workspace = Organization | WorkerOrganization;
function Avatar({ org, size = 28 }: { org: Workspace; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: "#4f46e5",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {org.logo_url ? (
        <Image
          source={{ uri: org.logo_url }}
          style={{ width: size, height: size }}
        />
      ) : (
        <Label style={{ fontSize: 10, fontFamily: fonts.bold, color: "#fff" }}>
          {org.company_name.slice(0, 2).toUpperCase()}
        </Label>
      )}
    </View>
  );
}
export function WorkspaceSelector({
  onChoose,
  onMode,
  onSettings,
  onCreate,
}: {
  onSettings: () => void;
  onCreate: () => void;
  onChoose: (org: Workspace) => void;
  onMode: (mode: "management" | "worker") => void;
}) {
  const access = useOrganization(),
    t = useT(),
    { colors, dark } = useTheme(),
    [open, setOpen] = useState(false),
    selected =
      access.mode === "worker"
        ? access.workerOrganization
        : access.organization,
    list =
      access.mode === "worker"
        ? access.workerOrganizations
        : access.organizations;
  const { enter, exit, progress } = useOverlayMotion("popover");
  useEffect(() => {
    if (open) enter();
  }, [open, enter]);
  const closeDropdown = (after?: () => void) =>
    exit(() => {
      setOpen(false);
      after?.();
    });
  const subtitle = (org: Workspace) =>
    "worker_id" in org
      ? org.profession || t("Worker")
      : t(humanizeRole(org.role.name));
  if (!selected) return null;
  return (
    <View
      style={{
        zIndex: 20,
        padding: 8,
        borderBottomWidth: 1,
        borderColor: dark ? "#1e293b" : "#f3f4f6",
      }}
    >
      {access.organizations.length > 0 &&
      access.workerOrganizations.length > 0 ? (
        <View style={{ margin: -8, marginBottom: 8 }}>
          <WorkspaceModeSwitch
            value={access.mode}
            onChange={(mode) => {
              setOpen(false);
              onMode(mode);
            }}
          />
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Choose organization")}
        accessibilityState={{ expanded: open }}
        onPress={() => (open ? closeDropdown() : setOpen(true))}
        style={({ pressed }) => ({
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 12,
          flexDirection: "row",
          gap: 10,
          alignItems: "center",
          backgroundColor: pressed ? colors["surface-soft"] : "transparent",
        })}
      >
        <Avatar org={selected} />
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Label
            numberOfLines={1}
            style={{ fontSize: 14, fontFamily: fonts.semibold }}
          >
            {selected.company_name}
          </Label>
          <Label
            numberOfLines={1}
            style={{
              fontSize: 11,
              lineHeight: 14,
              color: colors["text-subtle"],
              textTransform: "capitalize",
            }}
          >
            {subtitle(selected)}
          </Label>
        </View>
        <ChevronDown
          size={16}
          color={colors["text-subtle"]}
          style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}
        />
      </Pressable>
      {open ? (
        <Animated.View
          style={{
            opacity: progress,
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-6, 0],
                }),
              },
              {
                scale: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.95, 1],
                }),
              },
            ],
            position: "absolute",
            left: 8,
            right: 8,
            top: "100%",
            marginTop: 6,
            zIndex: 30,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: dark ? "#334155" : "#e5e7eb",
            backgroundColor: dark ? "#0f172a" : "#fff",
            padding: 4,
            boxShadow: "0px 8px 20px rgba(0,0,0,0.2)",
          }}
        >
          <ScrollView style={{ maxHeight: 240 }}>
            {list.map((org) => (
              <Pressable
                key={org.id}
                accessibilityRole="button"
                accessibilityState={{ selected: org.id === selected.id }}
                onPress={() => {
                  closeDropdown(() => onChoose(org));
                }}
                style={({ pressed }) => ({
                  paddingHorizontal: 10,
                  paddingVertical: 8,
                  borderRadius: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor:
                    org.id === selected.id || pressed
                      ? dark
                        ? "#1e293b"
                        : "#f3f4f6"
                      : "transparent",
                })}
              >
                <Avatar org={org} size={24} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Label numberOfLines={1} style={{ fontFamily: fonts.medium }}>
                    {org.company_name}
                  </Label>
                  <Label
                    numberOfLines={1}
                    style={{
                      fontSize: 11,
                      color: colors["text-subtle"],
                      textTransform: "capitalize",
                    }}
                  >
                    {subtitle(org)}
                  </Label>
                </View>
                {org.id === selected.id ? (
                  <Check size={14} color={colors.text} />
                ) : null}
              </Pressable>
            ))}
          </ScrollView>
          {access.mode === "management" &&
            access.organization &&
            permits(access.organization, ["MANAGE_ORG_SETTINGS"], true) && (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  closeDropdown(onSettings);
                }}
                style={{
                  padding: 12,
                  minHeight: 44,
                  flexDirection: "row",
                  gap: 10,
                  alignItems: "center",
                  borderTopWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Settings size={16} color={colors["text-muted"]} />
                <Label>{t("Organization settings")}</Label>
              </Pressable>
            )}
          {access.mode === "management" && (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                closeDropdown(onCreate);
              }}
              style={{
                padding: 12,
                minHeight: 44,
                flexDirection: "row",
                gap: 10,
                alignItems: "center",
                borderTopWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Plus size={16} color={colors["text-muted"]} />
              <Label>{t("Add organization")}</Label>
            </Pressable>
          )}
        </Animated.View>
      ) : null}
    </View>
  );
}
