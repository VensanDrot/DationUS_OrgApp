import { usePaginatedQuery } from "../hooks/usePaginatedQuery";
import { SheetPresence } from "./SheetPresence";
import { View, useWindowDimensions } from "react-native";
import { Trash2, ArrowLeft, FileCheck2 } from "lucide-react-native";
import { useTheme } from "../design/theme";
import { ScreenFooter } from "./ScreenFooter";
import { requestLeave } from "../lib/unsavedChanges";
import { LoadingState } from "./LoadingState";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useState } from "react";
import { router } from "expo-router";
import { randomUUID } from "expo-crypto";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { OrganizationGate } from "./OrganizationGate";
import { PageHeader, ErrorState, EmptyState } from "./PageElements";
import { Screen, Card, Label, Muted, Button } from "./ui";
import { CheckField, OptionPicker } from "./WorkflowControls";
import { Field } from "./Field";
import { Pagination } from "./ListControls";
import { Sheet } from "./Sheet";
import { api, errorText } from "../lib/session";
import { useOrganization } from "../lib/organizations";
import { useT } from "../lib/i18n";
import { usePreferences } from "../lib/preferences";
type Question = {
  id: string;
  label: string;
  type: "TEXT" | "CHOICE" | "CONSENT";
  required: boolean;
  options: string[];
};
type Version = {
  id: string;
  revision: number;
  title: string;
  description: string;
  active: boolean;
  fields: Question[];
  created_at: string;
};
type Detail = {
  service: { id: string; name: string };
  form: null | {
    revision: number;
    active: boolean;
    current: Version;
    versions: Version[];
  };
};
export function IntakeForms({ serviceId }: { serviceId?: string }) {
  const org = useOrganization((s) => s.organization);
  return (
    <OrganizationGate permissions={["MANAGE_INTAKE"]} organizationWide>
      <Content key={`${org?.id}:${serviceId}`} serviceId={serviceId} />
    </OrganizationGate>
  );
}
function Content({ serviceId }: { serviceId?: string }) {
  const { colors } = useTheme();
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    [page, setPage] = useState(1);
  const list = usePaginatedQuery({
    queryKey: ["org", org.id, "intake-services", page],
    enabled: !serviceId,
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          items: {
            id: string;
            name: string;
            intake_form: null | { revision: number; active: boolean };
          }[];
          total: number;
        }>(`/orgs/${org.id}/intake/services`, { params: { page }, signal })
      ).data,
  }, page, setPage, ["org", org.id, "intake-services"]);
  const detail = usePaginatedQuery<Detail>({
    queryKey: ["org", org.id, "intake-form", serviceId, page],
    enabled: !!serviceId,
    queryFn: async ({ signal }) =>
      (
        await api.get<Detail>(`/orgs/${org.id}/intake/services/${serviceId}`, {
          params: { page },
          signal,
        })
      ).data,
  }, page, setPage, ["org", org.id, "intake-form", serviceId]);
  const error = serviceId ? detail.error : list.error;
  return (
    <Screen>
      <PageHeader
        title={t("Pre-visit questions")}
        description={t(
          "Publish questions for customers to complete before their visit.",
        )}
        actions={
          <Button
            variant="outline"
            label={t(serviceId ? "Service settings" : "Services")}
            leading={<ArrowLeft size={16} color={colors.text} />}
            onPress={() =>
              requestLeave(() =>
                router.push(
                  serviceId
                    ? {
                        pathname: "/record/[kind]/[id]",
                        params: { kind: "services", id: serviceId },
                      }
                    : "/services",
                ),
              )
            }
          />
        }
      />
      {error ? (
        <ErrorState
          message={errorText(error, t("Unable to load. Try again."))}
          onRetry={() => {
            void (serviceId ? detail.refetch() : list.refetch());
          }}
        />
      ) : null}
      {serviceId ? (
        detail.data ? (
          <Editor
            key={`${serviceId}:${detail.data.form?.revision ?? 0}`}
            data={detail.data}
            page={detail.displayPage}
            setPage={detail.changePage}
            fetching={detail.isFetching}
            readFailed={Boolean(detail.error)}
          />
        ) : detail.isPending ? (
          <LoadingState />
        ) : null
      ) : list.isPending ? (
        <LoadingState />
      ) : (
        <>
          {list.data?.items.length ? (
            <Card style={{ padding: 0, gap: 0, overflow: "hidden" }}>
            {list.data.items.map((s, index) => (
              <View key={s.id} style={{ padding: 16, gap: 12, flexDirection: "row", flexWrap: "wrap", alignItems: "center", borderTopWidth: index ? 1 : 0, borderColor: colors.border }}>
                <FileCheck2 size={20} color={colors.brand} />
                <View style={{ flexGrow: 1, flexBasis: 160, minWidth: 0, gap: 2 }}>
                <Label style={{ fontSize: 14, fontWeight: "600" }}>{s.name}</Label>
                <Muted>
                  {t(
                    s.intake_form?.active
                      ? "Published"
                      : "Not assigned to new bookings",
                  )}
                  {s.intake_form
                    ? ` · ${t("Version")} ${s.intake_form.revision}`
                    : ""}
                </Muted>
                </View>
                <Button
                  variant="outline"
                  label={t(s.intake_form ? "Edit form" : "Create form")}
                  onPress={() =>
                    router.push({
                      pathname: "/intake-forms/[id]",
                      params: { id: s.id },
                    })
                  }
                />
              </View>
            ))}
            </Card>
          ) : list.data?.items.length === 0 ? (
            <EmptyState
              title={t("Create a service before adding an intake form.")}
            />
          ) : null}
          <Pagination
            total={list.data?.total ?? 0}
            pageSize={25}
            page={list.displayPage}
            hasMore={list.displayPage * 25 < (list.data?.total ?? 0)}
            busy={list.isFetching}
            onChange={list.changePage}
            onRefresh={() => {
              void list.refetch();
            }}
          />
        </>
      )}
    </Screen>
  );
}
function Editor({
  data,
  page,
  setPage,
  fetching,
  readFailed,
}: {
  data: Detail;
  page: number;
  setPage: (v: number) => void;
  fetching: boolean;
  readFailed: boolean;
}) {
  const org = useOrganization((s) => s.organization)!,
    t = useT(),
    locale = usePreferences((s) => s.locale),
    cache = useQueryClient(),
    current = data.form?.current;
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const [title, setTitle] = useState(current?.title ?? data.service.name),
    [description, setDescription] = useState(current?.description ?? ""),
    [active, setActive] = useState(current?.active ?? true),
    [assign, setAssign] = useState(false),
    [fields, setFields] = useState<Question[]>(current?.fields ?? []),
    [history, setHistory] = useState<Version | null>(null),
    [confirm, setConfirm] = useState(false);
  const save = useMutation({
    mutationFn: () =>
      api.post(`/orgs/${org.id}/intake/services/${data.service.id}`, {
        expected_revision: data.form?.revision ?? 0,
        title,
        description,
        active,
        assign_upcoming: active && assign,
        fields,
      }),
    onSuccess: async () => {
      setConfirm(false);
      await cache.invalidateQueries({
        queryKey: ["org", org.id, "intake-form", data.service.id],
      });
      await cache.invalidateQueries({
        queryKey: ["org", org.id, "intake-services"],
      });
    },
  });
  const draftFingerprint = JSON.stringify({
    title,
    description,
    active,
    assign,
    fields,
  });
  const savedFingerprint = JSON.stringify({
    title: current?.title ?? data.service.name,
    description: current?.description ?? "",
    active: current?.active ?? true,
    assign: false,
    fields: current?.fields ?? [],
  });
  useUnsavedChanges(
    draftFingerprint === savedFingerprint ? null : draftFingerprint,
    save.isPending,
  );
  const change = (id: string, patch: Partial<Question>) =>
      setFields((old) =>
        old.map((f) => (f.id === id ? { ...f, ...patch } : f)),
      ),
    valid =
      !!title.trim() &&
      fields.length > 0 &&
      fields.every(
        (f) =>
          f.label.trim() &&
          (f.type !== "CHOICE" ||
            (f.options.length >= 2 &&
              f.options.length <= 20 &&
              f.options.every((v) => v.trim().length > 0 && v.trim().length <= 150) &&
              new Set(f.options.map((v) => v.trim())).size ===
                f.options.length)),
      );
  return (
    <>
      <View
        style={{
          flexDirection: width >= 1280 ? "row" : "column",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        <View style={{ flex: 1, minWidth: 0, gap: 16 }}>
          <Card>
            <Label style={{ fontWeight: "700", fontSize: 18 }}>
              {data.service.name}
            </Label>
            <Field
              label={t("Form title")}
              value={title}
              maxLength={150}
              onChangeText={setTitle}
              editable={!readFailed && !save.isPending}
            />
            <Field
              label={t("Introduction")}
              value={description}
              multiline
              style={{ minHeight: 68, textAlignVertical: "top" }}
              maxLength={2000}
              onChangeText={setDescription}
              editable={!readFailed && !save.isPending}
            />
            <CheckField
              label={t("Assign to new bookings")}
              value={active}
              onChange={(v) => {
                setActive(v);
                if (!v) setAssign(false);
              }}
              disabled={readFailed || save.isPending}
            />
            <CheckField
              label={t("Also assign to upcoming bookings without a form")}
              value={assign}
              onChange={setAssign}
              disabled={readFailed || !active || save.isPending}
            />
            <Muted>
              {t(
                "Only future pending and confirmed bookings without a form are included. Existing forms and answers stay unchanged.",
              )}
            </Muted>
          </Card>
          {fields.map((f, index) => (
            <Card key={f.id}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <Label style={{ fontWeight: "700" }}>
                  {t("Question")} {index + 1}
                </Label>
                <Button
                  size="sm"
                  variant="ghost"
                  label=""
                  accessibilityLabel={`${t("Remove question")} ${index + 1}`}
                  leading={<Trash2 size={16} color={colors["text-muted"]} />}
                  disabled={readFailed || save.isPending}
                  onPress={() => setFields(fields.filter((x) => x.id !== f.id))}
                />
              </View>
              <Field
                label={t("Question or consent text")}
                value={f.label}
                editable={!readFailed && !save.isPending}
                multiline
                style={{ minHeight: 68, textAlignVertical: "top" }}
                maxLength={500}
                onChangeText={(label) => change(f.id, { label })}
              />
              <OptionPicker
                label={t("Question type")}
                value={f.type}
                disabled={readFailed || save.isPending}
                onChange={(v) =>
                  v !== f.type && change(f.id, { type: v as Question["type"], options: [] })
                }
                options={[
                  { value: "TEXT", label: t("Text answer") },
                  { value: "CHOICE", label: t("Single choice") },
                  { value: "CONSENT", label: t("Consent checkbox") },
                ]}
              />
              {f.type === "CHOICE" ? (
                <Field
                  label={t("Options, one per line")}
                  helperText={t("Enter 2–20 different options, one per line, up to 150 characters each. Do not leave any lines blank.")}
                  value={f.options.join("\n")}
                  editable={!readFailed && !save.isPending}
                  multiline
                  style={{ minHeight: 68, textAlignVertical: "top" }}
                  maxLength={20 * 150 + 19}
                  onChangeText={(v) => change(f.id, { options: v.split("\n") })}
                />
              ) : null}
              <CheckField
                label={t("Required answer")}
                value={f.required}
                disabled={readFailed || save.isPending}
                onChange={(required) => change(f.id, { required })}
              />
            </Card>
          ))}
          <ScreenFooter>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              <Button
                variant="outline"
                label={t("Add question")}
                disabled={readFailed || fields.length >= 30 || save.isPending}
                onPress={() =>
                  setFields([
                    ...fields,
                    {
                      id: randomUUID(),
                      label: "",
                      type: "TEXT",
                      required: true,
                      options: [],
                    },
                  ])
                }
              />
              <Button
                label={t("Publish version")}
                disabled={readFailed || !valid || save.isPending}
                loading={save.isPending}
                onPress={() => {
                  if (readFailed || !valid || save.isPending) return;
                  save.reset();
                  setConfirm(true);
                }}
              />
            </View>
          </ScreenFooter>
        </View>
        <View style={{ width: width >= 1280 ? 320 : "100%", gap: 16 }}>
          <Card>
            <Label style={{ fontWeight: "700" }}>
              {t("Versioned consent")}
            </Label>
            <Muted>
              {t(
                "Existing bookings keep their original form. You can optionally assign this version to upcoming bookings that have no form yet.",
              )}
            </Muted>
            <Muted>
              {t(
                "Answers are private. Grant intake-view and intake-review permissions only to the staff who need them.",
              )}
            </Muted>
          </Card>
          <Card>
            <Label style={{ fontWeight: "700" }}>{t("Version history")}</Label>
            {!data.form ? <Muted>{t("No published versions yet.")}</Muted> : null}
            {data.form?.versions.map((v) => (
              <Button
                key={v.id}
                variant="outline"
                label={`${t("Version")} ${v.revision} · ${new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(v.created_at))}`}
                onPress={() => setHistory(v)}
              />
            ))}
            <Pagination
              page={page}
              pageSize={10}
              total={data.form?.revision ?? 0}
              hasMore={page * 10 < (data.form?.revision ?? 0)}
              busy={fetching || save.isPending}
              onChange={setPage}
              onRefresh={() => {
                void cache.invalidateQueries({
                  queryKey: ["org", org.id, "intake-form", data.service.id],
                });
              }}
            />
          </Card>
        </View>
      </View>
      <SheetPresence>{history ? (
        <Sheet
          title={`${t("Version")} ${history.revision} · ${history.title}`}
          onClose={() => setHistory(null)}
        >
          <Muted>{history.description}</Muted>
          {history.fields.map((f) => (
            <Label key={f.id}>
              {f.label}
              {f.required ? " *" : ""}
              {f.type === "CHOICE" ? ` (${f.options.join(" / ")})` : ""}
            </Label>
          ))}
        </Sheet>
      ) : null}</SheetPresence>
      <SheetPresence>{confirm ? (
        <Sheet
          title={t("Publish version")}
          busy={save.isPending}
          onClose={() => setConfirm(false)}
        >
          <Label>{title}</Label>
          <Muted>
            {t(
              active
                ? "Assign to new bookings"
                : "Not assigned to new bookings",
            )}
          </Muted>
          {assign && active ? (
            <Muted>
              {t("Also assign to upcoming bookings without a form")}
            </Muted>
          ) : null}
          {save.error ? (
            <Label accessibilityRole="alert" style={{ color: colors.danger }}>
              {errorText(save.error, t("Unable to save. Try again."))}
            </Label>
          ) : null}
          <Button
            label={t("Publish version")}
            loading={save.isPending}
            disabled={readFailed || !valid || save.isPending}
            onPress={() => { if (!readFailed && valid && !save.isPending) save.mutate(); }}
          />
        </Sheet>
      ) : null}</SheetPresence>
    </>
  );
}
