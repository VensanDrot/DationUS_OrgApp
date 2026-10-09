import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { requestLeave } from "../lib/unsavedChanges";
import { Animated } from "react-native";
import { useContext, useLayoutEffect, useState } from "react";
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
  type?: "text" | "number" | "date" | "time" | "check" | "select";
  options?: { value: string; label: string }[];
  required?: boolean;
  initial?: string | boolean;
  maxLength?: number;
  visibleWhen?: { key: string; value: string | boolean };
};
export function FormSheet({
  title,
  inline = false,
  description,
  fields,
  permissions,
  wide = false,
  onClose,
  write,
}: {
  title: string;
  inline?: boolean;
  description?: string;
  fields: FormField[];
  permissions: string[];
  wide?: boolean;
  onClose: () => void;
  write: (v: FormValues) => Promise<unknown>;
}) {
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
  const locked = action.busy || action.uncertain,
    valid = fields.every(
      (f) =>
        !f.required ||
        (f.type === "check"
          ? values[f.key] === true
          : String(values[f.key]).trim().length > 0),
    );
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
      {fields
        .filter(
          (f) =>
            !f.visibleWhen || values[f.visibleWhen.key] === f.visibleWhen.value,
        )
        .map((f) =>
          f.type === "check" ? (
            <CheckField
              key={f.key}
              label={t(f.label)}
              value={!!values[f.key]}
              onChange={(v) => set(f.key, v)}
              disabled={locked}
            />
          ) : f.type === "date" ? (
            <DateField
              key={f.key}
              label={t(f.label)}
              value={String(values[f.key])}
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
              value={String(values[f.key])}
              onChangeText={(v) => set(f.key, v)}
              keyboardType={f.type === "number" ? "decimal-pad" : "default"}
              maxLength={f.maxLength ?? 500}
              editable={!locked}
            />
          ),
        )}
      <CheckField
        label={t("I confirm the details above.")}
        value={confirmed}
        onChange={setConfirmed}
        disabled={locked}
      />
      <ActionFeedback action={action} />
      <Button
        label={t(inline ? "Save changes" : "Confirm")}
        loading={action.busy}
        disabled={!valid || !confirmed || locked}
        onPress={() =>
          void action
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
    </Container>
  );
}

function InlineForm({
  children,
  busy,
  onClose,
  beforeClose,
}: {
  children: React.ReactNode;
  title: string;
  busy: boolean;
  onClose: () => void;
  beforeClose?: (dismiss: () => void) => void;
}) {
  const t = useT();
  const presence = useContext(SheetPresenceContext);
  const { progress, enter, exit, isClosing } = useOverlayMotion("dialog");
  useLayoutEffect(() => {
    if (presence?.exiting) exit(presence.complete, true);
    else enter();
  }, [presence?.exiting, presence?.complete, enter, exit]);
  return (
    <Animated.View
      pointerEvents={presence?.exiting || isClosing ? "none" : "auto"}
      style={{ gap: 16, opacity: progress }}
    >
      {children}
      <Button
        variant="ghost"
        label={t("Cancel")}
        disabled={busy}
        onPress={() => (beforeClose ? beforeClose(onClose) : onClose())}
      />
    </Animated.View>
  );
}
