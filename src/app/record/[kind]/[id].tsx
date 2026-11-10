import { ServiceWorkspace } from "../../../components/ServiceWorkspace";
import { CustomerWorkspace } from "../../../components/CustomerWorkspace";
import { BranchEditor } from "../../../components/BranchEditor";
import { TabPanel } from "../../../components/TabPanel";
import { useState } from "react";
import { isAxiosError } from "axios";
import { PaymentPolicyOverride } from "../../../components/PaymentPolicyOverride";
import { BranchTools } from "../../../components/BranchTools";
import {
  ServiceAddons,
  ServicePriceOverrides,
} from "../../../components/ServiceTools";
import { CustomerTools } from "../../../components/CustomerTools";
import { OrganizationTranslations } from "../../../components/OrganizationTranslations";
import { BranchExceptions } from "../../../components/Schedules";
import { RecordActivity } from "../../../components/RecordActivity";
import { canManagePhotos } from "../../../lib/photos";
import { RelatedBookings } from "../../../components/RelatedBookings";
import { ServicePrice } from "../../../components/ServicePrice";
import { LoadingState } from "../../../components/LoadingState";
import { ServiceAssignments } from "../../../components/ServiceAssignments";
import { PageHeader, Tabs, ErrorState } from "../../../components/PageElements";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api, errorText, useSession } from "../../../lib/session";
import { useOrganization, permits } from "../../../lib/organizations";
import { useT } from "../../../lib/i18n";
import {
  Screen,
  Title,
  Card,
  Label,
  Muted,
  Button,
} from "../../../components/ui";
import { OrganizationGate } from "../../../components/OrganizationGate";
import {
  directoryConfig,
  type DirectoryKind,
} from "../../../components/Directory";
import type { CustomerDetail } from "../../../types/customer.types";
import type { ServiceDetail } from "../../../types/service.types";
import type { Branch } from "../../../types/branch.types";
import type { Worker } from "../../../types/team.types";
export default function RecordPage() {
  const { kind, id } = useLocalSearchParams<{ kind: string; id: string }>();
  const t = useT();
  if (!Object.hasOwn(directoryConfig, kind))
    return (
      <Screen>
        <Title>{t("Not found")}</Title>
        <Button
          label={t("Back to workspace")}
          onPress={() => router.replace("/home")}
        />
      </Screen>
    );
  return (
    <OrganizationGate
      permissions={[directoryConfig[kind as DirectoryKind].permission]}
    >
      {kind === "branches" ? (
        <BranchEditor id={id} />
      ) : kind === "customers" ? (
        <CustomerWorkspace id={id} />
      ) : kind === "services" ? (
        <ServiceWorkspace id={id} />
      ) : (
        <Details kind={kind as DirectoryKind} id={id} />
      )}
    </OrganizationGate>
  );
}
function Details({ kind, id }: { kind: DirectoryKind; id: string }) {
  const org = useOrganization((s) => s.organization)!;
  const user = useSession((s) => s.user)!;
  const t = useT();
  const q = useQuery({
    queryKey: ["org", org.id, user.id, kind, id, {
      branchScope: org.branch_scope ? [...org.branch_scope].sort() : null,
      permissions: [...(org.effective_permissions ?? [])].sort(),
    }],
    queryFn: async ({ signal }) =>
      (
        await api.get<CustomerDetail | ServiceDetail | Branch | Worker>(
          `/orgs/${org.id}/${kind}/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data,
  });
  const denied = isAxiosError(q.error) && [401, 403].includes(q.error.response?.status ?? 0);
  const r = denied ? undefined : q.data;
  const [tab, setTab] = useState("overview");
  const items = [
    { value: "overview", label: t("Overview") },
    ...(kind === "services"
      ? [
          { value: "assignments", label: t("Branches & workers") },
          { value: "addons", label: t("Add-ons") },
          { value: "pricing", label: t("Prices") },
        ]
      : []),
    ...(kind === "branches"
      ? [
          { value: "hours", label: t("Hours & closures") },
          { value: "team", label: t("Workers & services") },
          { value: "reviews", label: t("Reviews") },
        ]
      : []),
    ...(kind === "customers"
      ? [
          { value: "bookings", label: t("Bookings") },
          { value: "payments", label: t("Cards & invitations") },
        ]
      : []),
    ...(kind === "customers" ||
    (kind === "services" && permits(org, ["VIEW_SERVICES"], true))
      ? [{ value: "history", label: t("History") }]
      : []),
    ...((kind === "services" || kind === "branches") &&
    permits(org, ["MANAGE_ORG_SETTINGS"], true)
      ? [{ value: "translations", label: t("Translations") }]
      : []),
  ];
  return (
    <Screen
      refreshing={q.isRefetching}
      onRefresh={() => {
        void q.refetch();
      }}
    >
      <Button
        variant="ghost"
        label={t(
          kind === "services" &&
            r &&
            "booking_type" in r &&
            r.booking_type === "CLASS"
            ? "Classes"
            : directoryConfig[kind].title,
        )}
        onPress={() =>
          router.replace(
            kind === "services" &&
              r &&
              "booking_type" in r &&
              r.booking_type === "CLASS"
              ? { pathname: "/classes", params: { view: "programs" } }
              : kind === "workers"
                ? "/team"
                : `/${kind}`,
          )
        }
      />
      <PageHeader
        title={t(
          {
            services: "Service details",
            customers: "Customer details",
            branches: "Branch details",
            workers: "Worker details",
          }[kind],
        )}
        actions={
          kind === "branches" && r && permits(org, ["UPDATE_BRANCH"]) ? (
            <Button
              label={t("Edit branch")}
              onPress={() =>
                router.push({ pathname: "/branch/edit/[id]", params: { id } })
              }
            />
          ) : kind === "customers" && r && permits(org, ["UPDATE_CUSTOMER"]) ? (
            <Button
              label={t("Edit customer")}
              onPress={() =>
                router.push({ pathname: "/customer/edit/[id]", params: { id } })
              }
            />
          ) : kind === "services" &&
            r &&
            permits(org, ["UPDATE_SERVICE"], true) ? (
            <Button
              label={t("Edit service")}
              onPress={() =>
                router.push({ pathname: "/service/edit/[id]", params: { id } })
              }
            />
          ) : undefined
        }
      />
      {r ? <Tabs value={tab} onChange={setTab} items={items} /> : null}
      {q.isPending ? <LoadingState /> : null}
      {q.error ? (
        <ErrorState
          message={errorText(q.error, t("Unable to load. Try again."))}
          onRetry={() => void q.refetch()}
        />
      ) : null}
      {r &&
      (kind === "services" || kind === "branches") &&
      canManagePhotos(org, kind, id) ? (
        <Button
          variant="outline"
          label={t("Manage photos")}
          onPress={() =>
            router.push({
              pathname: "/photos/[kind]/[id]",
              params: { kind, id },
            })
          }
        />
      ) : null}
      <TabPanel value={tab} style={{ gap: 20 }}>
        {r && tab === "overview" ? (
          <Card>
            <Title>
              {"name" in r
                ? r.name
                : "first_name" in r
                  ? [r.first_name, r.last_name].filter(Boolean).join(" ")
                  : r.user.first_name + " " + r.user.last_name}
            </Title>
            <Label>{t(r.is_active ? "Active" : "Inactive")}</Label>
            {"description" in r && r.description ? (
              <Label>{r.description}</Label>
            ) : null}
            {"notes" in r && r.notes ? <Label>{r.notes}</Label> : null}
            {"merged_emails" in r
              ? r.merged_emails.map((x, i) => (
                  <Label key={"email" + i}>{x.value}</Label>
                ))
              : null}
            {"merged_phones" in r
              ? r.merged_phones.map((x, i) => (
                  <Label key={"phone" + i}>{x.value}</Label>
                ))
              : null}
            {"timezone" in r ? (
              <>
                <Label>{r.timezone}</Label>
                <Label>
                  {[r.address, r.city, r.state, r.zip_code]
                    .filter(Boolean)
                    .join(", ")}
                </Label>
                {r.phone ? <Label>{r.phone}</Label> : null}
                {r.email ? <Label>{r.email}</Label> : null}
              </>
            ) : null}
            {"profession" in r ? (
              <>
                <Label>{r.profession}</Label>
                <Muted>{r.about}</Muted>
              </>
            ) : null}
            {"duration_minutes" in r ? (
              <Label>
                {r.duration_minutes} {t("min")}
              </Label>
            ) : null}
          </Card>
        ) : null}
        {r &&
        (kind === "services" || kind === "branches") &&
        tab === "overview" &&
        "customer_payment_policy_override" in r ? (
          <PaymentPolicyOverride
            key={`${r.id}:policy`}
            value={r.customer_payment_policy_override}
            url={`/orgs/${org.id}/${kind}/${r.id}`}
            permission={
              kind === "services" ? "UPDATE_SERVICE" : "UPDATE_BRANCH"
            }
            wide={kind === "services"}
            publicBooking={
              "public_booking_enabled_override" in r
                ? r.public_booking_enabled_override
                : undefined
            }
          />
        ) : null}
        {r &&
        tab === "overview" &&
        kind === "services" &&
        "branch_services" in r ? (
          <>
            <ServicePrice
              key={r.id}
              service={r}
              reload={() => q.refetch({ throwOnError: true })}
            />
            {r.booking_type === "CLASS" ? (
              <Card>
                <Title>{t("Class billing")}</Title>
                <Label>{t(r.class_billing_mode ?? "PER_SESSION")}</Label>
                <Muted>
                  {t("Capacity")}: {r.default_capacity}
                </Muted>
                {r.class_sessions_per_cycle != null ? (
                  <Muted>
                    {t("Included sessions")}: {r.class_sessions_per_cycle}
                  </Muted>
                ) : null}
              </Card>
            ) : null}
            {permits(org, ["MANAGE_INTAKE"], true) ? (
              <Button
                variant="outline"
                label={t("Pre-visit questions")}
                onPress={() =>
                  router.push({
                    pathname: "/intake-forms/[id]",
                    params: { id: r.id },
                  })
                }
              />
            ) : null}
          </>
        ) : null}
        {r &&
        tab === "assignments" &&
        kind === "services" &&
        "branch_services" in r ? (
          <ServiceAssignments
            key={r.id}
            service={r}
            reload={() => q.refetch({ throwOnError: true })}
          />
        ) : null}
        {r &&
        tab === "addons" &&
        kind === "services" &&
        "branch_services" in r ? (
          <>
            <ServiceAddons service={r} />
          </>
        ) : null}
        {r &&
        tab === "pricing" &&
        kind === "services" &&
        "branch_services" in r ? (
          <ServicePriceOverrides service={r} />
        ) : null}
        {r && kind === "branches" && "timezone" in r ? (
          <>
            {tab === "team" ? <BranchTools branch={r} /> : null}
            {tab === "hours" ? <BranchExceptions branchId={id} /> : null}
            {tab === "reviews" ? (
              <RecordActivity kind="branches" id={id} reviews />
            ) : null}
          </>
        ) : null}
        {r &&
        tab === "history" &&
        (kind === "customers" ||
          (kind === "services" && permits(org, ["VIEW_SERVICES"], true))) ? (
          <RecordActivity
            kind={kind}
            id={id}
            currency={
              "currency" in r && typeof r.currency === "string"
                ? r.currency
                : "USD"
            }
          />
        ) : null}
        {r &&
        tab === "payments" &&
        kind === "customers" &&
        "merged_emails" in r ? (
          <CustomerTools customer={r} />
        ) : null}
        {r &&
        (kind === "services" || kind === "branches") &&
        tab === "translations" &&
        permits(org, ["MANAGE_ORG_SETTINGS"], true) ? (
          <OrganizationTranslations
            orgId={org.id}
            entityId={r.id}
            entityType={kind === "services" ? "SERVICE" : "BRANCH"}
          />
        ) : null}
        {r && tab === "bookings" && kind === "customers" ? (
          <RelatedBookings key={r.id} customerId={r.id} />
        ) : null}
      </TabPanel>
      {!q.error ? (
      <Button
        secondary
        label={t("Refresh")}
        loading={q.isFetching}
        onPress={() => {
          void q.refetch();
        }}
      />
      ) : null}
    </Screen>
  );
}
