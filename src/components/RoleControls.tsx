import { ToggleField } from "./ToggleField";
import { View, Pressable } from "react-native";
import { Check, ChevronDown, ChevronRight, CalendarDays, CreditCard, Users, Scissors, Building2, ShieldCheck } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { useState } from "react";
import { Card, Label, Muted } from "./ui";
import { Field } from "./Field";
import { OptionPicker } from "./WorkflowControls";
import { useT } from "../lib/i18n";
import {
  setConnectedPermissionState,
  setConnectedGroupState,
} from "../lib/permissionGraph";
import type {
  OrgPermission,
  PermissionCatalog,
  OrgRoleAuditEvent,
} from "../types/permissions.types";
const groups: [string, (p: OrgPermission) => boolean][] = [
  ["Bookings", (p) => p.includes("BOOKING") || p === "ASSIGN_WORKER"],
  [
    "Payments",
    (p) =>
      p.includes("BILLING") || p === "RECORD_PAYMENT" || p === "VIEW_REPORTS",
  ],
  ["Customers", (p) => p.includes("CUSTOMER") || p.includes("INTAKE")],
  ["Services", (p) => p.includes("SERVICE")],
  ["Team", (p) => p.includes("WORKER") && p !== "ASSIGN_WORKER"],
  [
    "Branches & schedules",
    (p) => p.includes("BRANCH") || p.includes("SCHEDULE"),
  ],
  [
    "Roles & settings",
    (p) => p.includes("ROLE") || p === "MANAGE_ORG_SETTINGS",
  ],
];
const label = (p: string) =>
  p
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (c) => c.toUpperCase());
export function RolePermissions({
  catalog,
  value,
  disabled,
  search,
  system = false,
  onChange,
}: {
  catalog: PermissionCatalog;
  value: OrgPermission[];
  disabled: boolean;
  search: string;
  system?: boolean;
  onChange: (v: OrgPermission[]) => void;
}) {
  const { colors } = useTheme();
  const t = useT(),
    [open, setOpen] = useState<string[]>(["Bookings"]);
  return (
    <>
      {groups.map(([title, match]) => {
        const all = catalog.permissions.filter(match),
          visible = all.filter((p) =>
            t(label(p)).toLowerCase().includes(search.toLowerCase()),
          ),
          expanded = !!search || open.includes(title);
        return visible.length ? (
          <View key={title} style={{ borderBottomWidth: 1, borderColor: colors.border }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
              onPress={() => setOpen(v => v.includes(title) ? v.filter(x => x !== title) : [...v, title])}
              style={{ minHeight: 64, paddingHorizontal: 16, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12 }}>
              <View style={{ width:36, height:36, borderRadius:8, backgroundColor:colors["surface-muted"], alignItems:"center", justifyContent:"center" }}>
                {(() => { const Icon = ({Bookings:CalendarDays,Payments:CreditCard,Customers:Users,Services:Scissors,Team:Users,"Branches & schedules":Building2,"Roles & settings":ShieldCheck} as Record<string,typeof Users>)[title]; return <Icon size={16} color={colors.brand}/>; })()}
              </View>
              <View style={{flex:1,gap:2}}><Label style={{fontSize:14,fontWeight:"600"}}>{t(title)}</Label><Muted style={{fontSize:12}}>{t("{{enabled}} of {{total}} enabled",{enabled:all.filter(p=>value.includes(p)).length,total:all.length})}</Muted></View>
              {expanded ? <ChevronDown size={16} color={colors["text-muted"]}/> : <ChevronRight size={16} color={colors["text-muted"]}/>}
            </Pressable>
            {expanded ? (
              <View style={{ paddingHorizontal: 20, paddingBottom: 16, gap: 12 }}>
                {system && !visible.some(p => value.includes(p)) ? <Muted style={{fontSize:12}}>{t("This system role has no access in this area.")}</Muted> : null}
                {!system ? <ToggleField
                  label={t("Select all in this group")}
                  value={all.every((p) => value.includes(p))}
                  disabled={disabled}
                  onChange={(yes) =>
                    onChange([
                      ...setConnectedGroupState(
                        value,
                        all,
                        yes,
                        catalog.dependencies,
                      ),
                    ])
                  }
                /> : null}
                {visible.filter(p => !system || value.includes(p)).map((p) => system ? (
                  <View key={p} style={{flexDirection:"row",alignItems:"center",gap:8,minHeight:48}}>
                    <View style={{width:20,height:20,borderRadius:10,backgroundColor:colors["success-subtle"],alignItems:"center",justifyContent:"center"}}><Check size={12} color={colors.success}/></View>
                    <Label style={{fontSize:14,flex:1}}>{t(label(p))}</Label>
                  </View>
                ) : (
                  <ToggleField
                    key={p}
                    label={t(label(p))}
                    value={value.includes(p)}
                    disabled={disabled}
                    onChange={(yes) =>
                      onChange([
                        ...setConnectedPermissionState(
                          value,
                          p,
                          yes,
                          catalog.dependencies,
                        ),
                      ])
                    }
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null;
      })}
    </>
  );
}
export function RoleHistory({ events }: { events: OrgRoleAuditEvent[] }) {
  const t = useT(),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("ALL");
  const batches = new Map<string, OrgRoleAuditEvent[]>();
  for (const e of events) {
    const key = e.batch_id ?? e.id;
    batches.set(key, [...(batches.get(key) ?? []), e]);
  }
  const rows = [...batches.entries()]
    .sort(
      (a, b) => Date.parse(b[1][0].changed_at) - Date.parse(a[1][0].changed_at),
    )
    .filter(([, batch]) => {
      const category = batch.some((e) =>
        ["CREATED", "DEACTIVATED", "REACTIVATED"].includes(e.action),
      )
        ? "LIFECYCLE"
        : batch.some((e) => e.kind === "ROLE")
          ? "DETAILS"
          : "PERMISSIONS";
      return (
        (filter === "ALL" || category === filter) &&
        batch.some((e) =>
          [
            e.actor?.name,
            e.actor?.email,
            e.reason,
            e.permission,
            e.old_name,
            e.new_name,
            e.old_description,
            e.new_description,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
      );
    });
  return (
    <>
      <Field
        label={t("Search audit history")}
        value={search}
        onChangeText={setSearch}
      />
      <OptionPicker
        label={t("Filter")}
        value={filter}
        onChange={setFilter}
        options={[
          ["ALL", "All changes"],
          ["LIFECYCLE", "Lifecycle"],
          ["DETAILS", "Role details"],
          ["PERMISSIONS", "Permissions"],
        ].map(([value, key]) => ({ value, label: t(key) }))}
      />
      {!rows.length ? (
        <Muted>{t("No results found.")}</Muted>
      ) : (
        rows.map(([id, items]) => (
          <Card key={id}>
            <Label>{new Date(items[0].changed_at).toLocaleString()}</Label>
            <Muted>{items[0].actor?.name ?? t("System")}</Muted>
            {items[0].reason ? <Label>{items[0].reason}</Label> : null}
            {items.map((e) => (
              <Card key={e.id}>
                <Label>
                  {t(e.action)}{" "}
                  {e.permission
                    ? t(label(e.permission))
                    : (e.new_name ?? e.old_name)}
                </Label>
                {e.old_name !== e.new_name && e.new_name ? (
                  <Muted>
                    {e.old_name ?? "—"} → {e.new_name}
                  </Muted>
                ) : null}
                {e.old_description !== e.new_description ? (
                  <Muted>
                    {e.old_description ?? "—"} → {e.new_description ?? "—"}
                  </Muted>
                ) : null}
              </Card>
            ))}
          </Card>
        ))
      )}
    </>
  );
}
