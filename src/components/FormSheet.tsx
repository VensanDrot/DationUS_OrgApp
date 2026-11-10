import { ServiceActivationChoices } from "./ServiceActivationChoices";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { useTheme } from "../design/theme";
import { Animated, View } from "react-native";
import { useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { SheetPresenceContext } from "./SheetPresence";
import { useOverlayMotion } from "../design/motion";
import { Sheet } from "./Sheet";
import { Field } from "./Field";
import { DateField } from "./DateField";
import { TimeField } from "./TimeField";
import { Button, Muted, Card, Label } from "./ui";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { useT } from "../lib/i18n";
import { useWorkspaceAction } from "../hooks/useWorkspaceAction";
import { ActionFeedback } from "./ActionFeedback";
export type FormValues = Record<string, string | boolean>;
export type FormField = {
  key: string;
  label: string;
  type?: "text" | "email" | "number" | "date" | "time" | "check" | "select" | "service-activation";
  options?: { value: string; label: string }[];
  activationBranch?: boolean;
  required?: boolean;
  initial?: string | boolean;
  maxLength?: number;
  minLength?: number;
  checkPanel?: boolean;
  placeholder?: string;
  helperText?: string;
  multiline?: boolean;
  row?: string;
  visibleWhen?: { key: string; value: string | boolean };
};
export function FormSheet({
  title,
  inline = false,
  disabled = false,
  submitLabel,
  submitVariant,
  cancelLabel,
  resetAction,
  requireConfirmation = true,
  fieldUpdates,
  description,
  recoveryMessage,
  summary,
  confirmationLabel,
  fields,
  permissions,
  wide = false,
  onClose,
  write,
}: {
  title: string;
  inline?: boolean;
  disabled?: boolean;
  submitLabel?: string;
  submitVariant?: "primary" | "danger";
  cancelLabel?: string;
  resetAction?: { label: string; disabled?: boolean; values: FormValues };
  requireConfirmation?: boolean;
  fieldUpdates?: { key: number; values: FormValues };
  description?: string;
  recoveryMessage?: string;
  summary?: ReactNode;
  confirmationLabel?: string;
  fields: FormField[];
  permissions: string[];
  wide?: boolean;
  onClose: () => void;
  write: (v: FormValues) => Promise<unknown>;
}) {
  const { colors } = useTheme();
  const t = useT(),
    action = useWorkspaceAction(permissions, wide),
    [values, setValues] = useState<FormValues>(() =>
      Object.fromEntries(
        fields.map((f) => [
          f.key,
          f.initial ?? (f.type === "check" ? false : ""),
        ]),
      ),
    ),
    [confirmed, setConfirmed] = useState(false);
  const [initial] = useState(() => JSON.stringify(values));
  const [saved, setSaved] = useState(false);
  const [closeRequest, setCloseRequest] = useState<(() => void) | null>(null);
  const dirty = !saved && JSON.stringify(values) !== initial;
  const draftId = useUnsavedChanges(
    dirty ? JSON.stringify(values) : null,
    action.busy,
  );
  const locked = disabled || action.busy || action.uncertain,
    valid = fields.every(
      (f) =>
        !f.required ||
        (f.type === "check"
          ? values[f.key] === true
          : String(values[f.key]).trim().length >= (f.minLength ?? 1)),
    );
  const [observedUpdate, setObservedUpdate] = useState(fieldUpdates?.key);
  // Calendar selections update only the supplied fields. Preserve other drafts,
  // and never change a request's values while a save/recovery is outstanding.
  if (fieldUpdates && fieldUpdates.key !== observedUpdate && !locked) {
    setObservedUpdate(fieldUpdates.key);
    setValues((current) => ({ ...current, ...fieldUpdates.values }));
    setConfirmed(false);
  }
  const cancel = () => {
    if (action.busy) return;
    if (!dirty) onClose();
    else if (inline) requestLeave(onClose, [draftId]);
    else setCloseRequest(() => onClose);
  };
  const visibleFields = fields.filter(f => !f.visibleWhen || values[f.visibleWhen.key] === f.visibleWhen.value);
  const rows: FormField[][] = [];
  for (const field of visibleFields) {
    const previous = rows[rows.length - 1];
    if (field.row && previous?.[0].row === field.row) previous.push(field);
    else rows.push([field]);
  }
  const set = (key: string, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    setConfirmed(false);
  };
  const Container = inline ? InlineForm : Sheet;
  return (
    <Container
      title={t(title)}
      busy={action.busy}
      onClose={onClose}
      beforeClose={
        dirty
          ? (dismiss) => { if (inline) requestLeave(() => dismiss(), [draftId]); else setCloseRequest(() => () => dismiss()); }
          : undefined
      }
    >
      {closeRequest ? <Card>
        <Label accessibilityRole="alert">{t("Discard changes?")}</Label>
        <Muted>{t("You have unsaved changes. Discard them and leave?")}</Muted>
        <Button label={t("Keep editing")} onPress={()=>setCloseRequest(null)} />
        <Button variant="danger" label={t("Discard changes")} disabled={action.busy} onPress={closeRequest} />
      </Card> : null}
      {description ? <Muted>{t(description)}</Muted> : null}
      {summary}
      {rows.map((row) => <View key={row[0].key} style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {row.map((f) => <View key={f.key} style={{ flexGrow: 1, flexBasis: row.length > 1 ? 240 : "100%", minWidth: 0, ...(f.checkPanel ? { padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors["surface-muted"] } : {}) }}>
          {f.type === "check" ? (
            <CheckField
              key={f.key}
              label={t(f.label)}
              helperText={f.checkPanel && f.helperText ? t(f.helperText) : undefined}
              value={!!values[f.key]}
              onChange={(v) => set(f.key, v)}
              disabled={locked}
            />
          ) : f.type === "date" ? (
            <DateField
              key={f.key}
              label={t(f.label)}
              value={String(values[f.key])}
              placeholder={f.placeholder ? t(f.placeholder) : undefined}
              onChange={(v) => set(f.key, v)}
              disabled={locked}
            />
          ) : f.type === "time" ? (
            <TimeField
              key={f.key}
              label={t(f.label)}
              value={String(values[f.key])}
              onChange={(v) => set(f.key, v)}
              disabled={locked}
            />
          ) : f.type === "service-activation" ? (
            <ServiceActivationChoices key={f.key} value={String(values[f.key])} onChange={v=>set(f.key,v)} disabled={locked} branch={f.activationBranch}/>
          ) : f.type === "select" ? (
            <OptionPicker
              key={f.key}
              label={t(f.label)}
              value={String(values[f.key])}
              onChange={(v) => set(f.key, v)}
              options={(f.options ?? []).map((o) => ({
                ...o,
                label: t(o.label),
              }))}
              disabled={locked}
            />
          ) : (
            <Field
              key={f.key}
              label={t(f.label)}
              helperText={f.helperText ? t(f.helperText) : undefined}
              value={String(values[f.key])}
              onChangeText={(v) => set(f.key, v)}
              keyboardType={f.type === "number" ? "decimal-pad" : f.type === "email" ? "email-address" : "default"}
              autoCapitalize={f.type === "email" ? "none" : undefined}
              autoCorrect={f.type === "email" ? false : undefined}
              placeholder={f.placeholder ? t(f.placeholder) : undefined}
              required={f.required}
              maxLength={f.maxLength ?? 500}
              editable={!locked}
              multiline={f.multiline}
              style={f.multiline ? { minHeight: 72, textAlignVertical: "top" } : undefined}
            />
          )}
          {f.helperText && !f.checkPanel && ["check", "date", "time", "select", "service-activation"].includes(f.type ?? "") ? <Muted style={{ fontSize: 12, lineHeight: 18, marginTop: 6 }}>{t(f.helperText)}</Muted> : null}
        </View>)}
      </View>)}
      {requireConfirmation ? <CheckField
        label={t(confirmationLabel ?? "I confirm the details above.")}
        value={confirmed}
        onChange={setConfirmed}
        disabled={locked}
      /> : null}
      <ActionFeedback action={action} recoveryMessage={recoveryMessage} />
      {resetAction ? <Button variant="ghost" label={t(resetAction.label)} disabled={locked || resetAction.disabled} onPress={() => {
        if (locked || resetAction.disabled) return;
        setValues(current => ({ ...current, ...resetAction.values }));
        setConfirmed(false);
      }} /> : null}
      <View style={inline || cancelLabel ? { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "flex-end" } : undefined}>
      {inline || cancelLabel ? <Button variant="secondary" label={t(cancelLabel ?? "Cancel")} disabled={action.busy} onPress={cancel} /> : null}
      <Button
        label={t(submitLabel ?? (inline ? "Save changes" : "Confirm"))}
        variant={submitVariant}
        loading={action.busy}
        disabled={!valid || (requireConfirmation && !confirmed) || locked}
        onPress={() =>
          !locked && valid && (!requireConfirmation || confirmed) && void action
            .run(async () => {
              await write(values);
              return true;
            })
            .then((ok) => {
              if (ok) {
                setSaved(true);
                onClose();
              }
            })
        }
      />
      </View>
    </Container>
  );
}

function InlineForm({
  children,
}: {
  children: React.ReactNode;
  title: string;
  busy: boolean;
  onClose: () => void;
  beforeClose?: (dismiss: () => void) => void;
}) {
  const { colors } = useTheme();
  const presence = useContext(SheetPresenceContext);
  const { progress, enter, exit, isClosing } = useOverlayMotion("dialog");
  useLayoutEffect(() => {
    if (presence?.exiting) exit(presence.complete, true);
    else enter();
  }, [presence?.exiting, presence?.complete, enter, exit]);
  return (
    <Animated.View
      pointerEvents={presence?.exiting || isClosing ? "none" : "auto"}
      style={{ gap: 12, padding: 16, borderWidth: 1, borderRadius: 16, borderColor: colors.border, backgroundColor: colors["surface-soft"], opacity: progress }}
    >
      {children}
    </Animated.View>
  );
}
