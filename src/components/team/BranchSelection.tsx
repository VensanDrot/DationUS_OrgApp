import { View } from "react-native";
import { Choice } from "../Choice";
import { Label, Button } from "../ui";
import { api } from "../../lib/session";
import { useT } from "../../lib/i18n";
import type { Paginated } from "../../types/pagination.types";
export type BranchChoice = { id: string; label: string };
export function BranchSelection({
  orgId,
  primaryFirst,
  value,
  onChange,
  disabled = false,
}: {
  orgId: string;
  primaryFirst: boolean;
  value: BranchChoice[];
  onChange: (v: BranchChoice[]) => void;
  disabled?: boolean;
}) {
  const t = useT();
  return (
    <View style={{ gap: 8 }}>
      {value.map((branch, index) => (
        <View
          key={branch.id}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Label style={{ flex: 1 }}>
            {branch.label}
            {primaryFirst && index === 0 ? ` · ${t("Primary")}` : ""}
          </Label>
          <Button
            variant="ghost"
            label={t("Remove")}
            accessibilityLabel={t("Remove {{name}}", { name: branch.label })}
            disabled={disabled}
            onPress={() => onChange(value.filter((b) => b.id !== branch.id))}
          />
        </View>
      ))}
      <Choice
        label={t("Add branch")}
        value={null}
        disabled={disabled}
        queryKey={["team-branches", orgId]}
        onChange={(branch) => {
          if (!value.some((b) => b.id === branch.id))
            onChange([...value, branch]);
        }}
        load={async (search, page) => {
          const { data } = await api.get<
            Paginated<{ id: string; name: string }>
          >(`/orgs/${orgId}/branches`, {
            params: { page, pageSize: 25, search: search || undefined },
          });
          return {
            items: data.items.map((b) => ({ id: b.id, label: b.name })),
            has_more: data.has_more,
          };
        }}
      />
    </View>
  );
}
