import { SheetPresence } from "./SheetPresence";
import { useState, useRef, type ReactNode } from "react";
import { Sheet } from "./Sheet";
import { ChevronDown, Check } from "lucide-react-native";
import { ScrollView, Pressable, View } from "react-native";
import { Choice, type ChoiceItem } from "./Choice";
import { Label } from "./ui";
import { useTheme } from "../design/theme";
import { api } from "../lib/session";
export type WorkflowChoice = ChoiceItem & { timezone?: string; kind?: string };
export function WorkflowPicker({
  orgId,
  kind,
  label,
  value,
  onChange,
  branchId,
  recovery = false,
  placeholder,
  disabled = false,
}: {
  orgId: string;
  kind: string;
  label: string;
  value: WorkflowChoice | null;
  onChange: (v: WorkflowChoice) => void;
  branchId?: string;
  recovery?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <Choice
      disabled={disabled}
      label={label}
      placeholder={placeholder}
      minSearchLength={kind === "customer" ? 2 : 0}
      value={value}
      onChange={onChange}
      queryKey={["workflow-choices", orgId, kind, branchId, recovery]}
      load={async (search, page) => {
        if (kind === "customer" && search.trim().length < 2)
          return { items: [], has_more: false };
        const { data } = await api.get<{
          items: WorkflowChoice[];
          total: number;
        }>(`/orgs/${orgId}/booking-workflow/choices`, {
          params: {
            kind,
            search,
            page,
            branch_id: branchId,
            recovery: String(recovery),
          },
        });
        return { ...data, has_more: page * 25 < data.total };
      }}
    />
  );
}
export function OptionPicker({
  label,
  value,
  onChange,
  options,
  initialValue,
  placeholder,
  disabled = false,
  hideLabel = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string; leading?: ReactNode }[];
  initialValue?: string;
  placeholder?: string;
  disabled?: boolean;
  hideLabel?: boolean;
}) {
  const [open, setOpen] = useState(false),
    { colors } = useTheme(),
    list = useRef<ScrollView>(null);
  if (disabled && open) setOpen(false);
  const selected = options.find((o) => o.value === value);
  return (
    <View style={{ gap: 6 }}>
      {!hideLabel && (
        <Label style={{ color: colors["text-muted"] }}>{label}</Label>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{text: selected?.label ?? placeholder ?? label}}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 10,
          minHeight: 44,
          opacity: disabled ? 0.5 : 1,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: colors.surface,
        }}
      >
        {selected?.leading}
        <Label style={{ flex: 1, minWidth: 0 }}>{selected?.label ?? placeholder ?? label}</Label>
        <ChevronDown size={16} color={colors["text-muted"]} />
      </Pressable>
      <SheetPresence>
        {open && !disabled ? (
          <Sheet title={label} onClose={() => setOpen(false)}>
            {(dismiss) => (
              <ScrollView
                ref={list}
                style={{ maxHeight: 320 }}
                onContentSizeChange={() => {
                  const index = options.findIndex(
                    (o) => o.value === (value || initialValue),
                  );
                  if (index >= 0)
                    list.current?.scrollTo({
                      y: Math.max(0, index * 44 - 132),
                      animated: false,
                    });
                }}
              >
                {options.map((o) => (
                  <Pressable
                    key={o.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: o.value === value }}
                    onPress={() => dismiss(() => onChange(o.value))}
                    style={{
                      minHeight: 44,
                      padding: 12,
                      borderRadius: 8,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      backgroundColor:
                        o.value === value
                          ? colors["surface-soft"]
                          : "transparent",
                    }}
                  >
                    {o.leading}
                    <Label style={{ flex: 1 }}>{o.label}</Label>
                    {o.value === value ? (
                      <Check size={16} color={colors.text} />
                    ) : null}
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </Sheet>
        ) : null}
      </SheetPresence>
    </View>
  );
}
export function CheckField({
  label,
  value,
  onChange,
  disabled = false,
  hideLabel = false,
  helperText,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  hideLabel?: boolean;
  helperText?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={helperText ? `${label}. ${helperText}` : label}
      accessibilityState={{ checked: value, disabled }}
      aria-checked={value}
      disabled={disabled}
      onPress={() => onChange(!value)}
      style={{
        flexDirection: "row",
        alignItems: helperText ? "flex-start" : "center",
        gap: 10,
        minHeight: 44,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 4,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: value ? "#4f46e5" : colors.surface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {value ? <Check size={15} color="#fff" /> : null}
      </View>
      <View style={{ flex: 1, gap: 4 }}><Label style={helperText ? { fontWeight: "600", fontSize: 14 } : undefined}>{label}</Label>{helperText ? <Label style={{ color: colors["text-muted"], fontSize: 12, lineHeight: 18 }}>{helperText}</Label> : null}</View>
    </Pressable>
  );
}
