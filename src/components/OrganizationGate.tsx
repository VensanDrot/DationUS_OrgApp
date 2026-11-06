import { Redirect, router } from "expo-router";
import { Fragment, type PropsWithChildren } from "react";
import { useSession } from "../lib/session";
import { permits, useOrganization } from "../lib/organizations";
import { Screen, Title, Muted, Button } from "./ui";
import { useT } from "../lib/i18n";
export function OrganizationGate({
  permissions,
  organizationWide = false,
  children,
}: PropsWithChildren<{ permissions: string[]; organizationWide?: boolean }>) {
  const user = useSession((s) => s.user);
  const org = useOrganization((s) => s.organization);
  const t = useT();
  const mode = useOrganization((s) => s.mode);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  if (mode === "worker") return <Redirect href="/my-day" />;
  if (!org) return <Redirect href="/organizations" />;
  const branchRestricted = organizationWide && org.branch_scope !== null;
  if (!permits(org, permissions, organizationWide))
    return (
      <Screen>
        <Title>{t(branchRestricted ? "Organization-wide access required" : "Access denied")}</Title>
        <Muted>{t(branchRestricted ? "This page changes settings shared by every branch." : "Your role does not have access to this page.")}</Muted>
        <Button
          label={t("Back to workspace")}
          onPress={() => router.replace("/home")}
        />
      </Screen>
    );
  return <Fragment key={`${user.id}:${org.id}`}>{children}</Fragment>;
}
