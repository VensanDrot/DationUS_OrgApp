import { LoadingState } from "../../components/LoadingState";
import { useRef, useState } from "react";
import { View } from "react-native";
import { isAxiosError } from "axios";
import { MailX, Shield, Scissors } from "lucide-react-native";
import { UserAvatar } from "../../components/UserAvatar";
import { AuthLayout } from "../../components/AuthLayout";
import { useTheme } from "../../design/theme";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Title, Card, Label, Muted, Button } from "../../components/ui";
import { Field } from "../../components/Field";
import { api, useSession, errorText } from "../../lib/session";
import { rememberInvite, validInviteToken } from "../../lib/pendingInvite";
import { refreshTeamAccess } from "../../lib/team/refreshAccess";
import { usePreferences } from "../../lib/preferences";
import { useT } from "../../lib/i18n";
import type { InvitePreview } from "../../types/team.types";
export default function Page() {
  const { token } = useLocalSearchParams<{ token: string }>();
  return <Invite key={token} token={token} />;
}
function Invite({ token }: { token: string }) {
  const { colors } = useTheme();
  const locale = usePreferences((state) => state.locale);
  const t = useT(),
    user = useSession((s) => s.user),
    cache = useQueryClient();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(""),
    [declining, setDeclining] = useState(false),
    [reason, setReason] = useState("");
  const flight = useRef(false);
  const q = useQuery({
    queryKey: ["invite", token, user?.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<InvitePreview>(`/invites/${encodeURIComponent(token)}`, {
          signal,
        })
      ).data,
    enabled: validInviteToken(token),
    retry: false,
  });
  const invite = q.isError ? undefined : q.data;
  async function act(action: "accept" | "decline") {
    if (flight.current) return;
    flight.current = true;
    setBusy(true);
    setError("");
    try {
      await rememberInvite(token);
      if (!user) {
        router.push(invite?.user.needs_signup ? "/register" : "/login");
        return;
      }
      if (invite?.user.id !== user.id)
        throw new Error(
          "Sign in with the account this invitation was sent to.",
        );
      if (action === "accept" && user.legal?.acceptance_required) {
        router.push("/legal-acceptance");
        return;
      }
      await api.post(
        `/invites/${encodeURIComponent(token)}/${action}`,
        action === "decline"
          ? { reason: reason.trim() || undefined }
          : undefined,
      );
      setDone(action);
      await rememberInvite(null);
      void cache.invalidateQueries({ queryKey: ["organizations"] });
      void cache.invalidateQueries({ queryKey: ["notifications"] });
      if (action === "accept") void refreshTeamAccess().catch(() => {});
    } catch (e) {
      setError(errorText(e, t("Unable to save. Try again.")));
    } finally {
      flight.current = false;
      setBusy(false);
    }
  }
  const unavailable =
    !done && !invite && !(q.isPending && validInviteToken(token));
  const status = isAxiosError(q.error) ? q.error.response?.status : undefined;
  const invalid = !validInviteToken(token) || status === 404 || status === 410;
  return (
    <AuthLayout variant="verification">
      <Card style={{ gap: 20 }}>
        {error ? <View style={{padding:12,borderRadius:12,borderWidth:1,borderColor:colors.danger,backgroundColor:colors["danger-subtle"]}}><Label accessibilityRole="alert" style={{color:colors.danger}}>{error}</Label></View> : null}
        {done ? (
          <View style={{ gap: 20 }}>
            <Title>
              {t(
                done === "accept"
                  ? "Invitation accepted"
                  : "Invitation declined",
              )}
            </Title>
            <Button
              label={t("Continue")}
              onPress={() => router.replace("/organizations")}
            />
          </View>
        ) : q.isPending && validInviteToken(token) ? (
          <LoadingState />
        ) : !invite ? (
          <View style={{ gap: 16 }}>
            <View style={{ alignItems: "center", gap: 12 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  backgroundColor: colors["surface-soft"],
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MailX size={28} color={colors["text-muted"]} />
              </View>
              <Title>{t("Invitation unavailable")}</Title>
              <Label
                accessibilityRole="alert"
                style={{ textAlign: "center", color: colors["text-muted"] }}
              >
                {invalid
                  ? t(
                      "This invitation link is invalid or no longer available. Ask your organization for a new invitation.",
                    )
                  : t(
                      "We couldn't load this invitation. Check your connection and try again.",
                    )}
              </Label>
            </View>
            {!invalid ? (
              <Button
                secondary
                label={t("Try again")}
                loading={q.isFetching}
                onPress={() => void q.refetch()}
              />
            ) : null}
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 16,
                paddingBottom: 20,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <UserAvatar
                user={{
                  first_name: invite.organization.name,
                  last_name: "",
                  avatar_url: invite.organization.logo_url,
                }}
                size={56}
                square
              />
              <View style={{ flex: 1, gap: 4 }}>
                <Muted
                  style={{
                    fontSize: 12,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    fontWeight: "600",
                  }}
                >
                  {t("You've been invited")}
                </Muted>
                <Title>{invite.organization.name}</Title>
              </View>
            </View>
            <Label>
              {t("{{inviter}} has invited you to join {{organization}}.", {
                inviter: invite.inviter_name,
                organization: invite.organization.name,
              })}
            </Label>
            {invite.as_staff && invite.staff ? (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Shield size={20} color={colors["text-muted"]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Muted style={{ fontSize: 12 }}>{t("Staff")}</Muted>
                  <Label>
                    {invite.staff.role_name
                      ?.replace(/^ORG_/, "")
                      .replace(/_/g, " ") || t("Team member")}
                  </Label>
                  {invite.staff.branches.length ? (
                    <Muted style={{ fontSize: 12 }}>
                      {t("Access to {{branches}}", {
                        branches: invite.staff.branches
                          .map((b) => b.name)
                          .join(", "),
                      })}
                    </Muted>
                  ) : null}
                </View>
              </View>
            ) : null}
            {invite.as_worker && invite.worker ? (
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Scissors size={20} color={colors["text-muted"]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Muted style={{ fontSize: 12 }}>{t("Worker")}</Muted>
                  <Label>
                    {invite.worker.profession || t("Booking-facing worker")}
                  </Label>
                  {invite.worker.branches.length ? (
                    <Muted style={{ fontSize: 12 }}>
                      {t("Takes bookings at {{branches}}", {
                        branches: invite.worker.branches
                          .map((b) => b.name)
                          .join(", "),
                      })}
                    </Muted>
                  ) : null}
                  <Label style={{ color: colors.brand, fontSize: 12 }}>
                    {t("You'll appear on the public booking page.")}
                  </Label>
                </View>
              </View>
            ) : null}
            {invite.message ? (
              <View
                style={{
                  padding: 16,
                  borderRadius: 12,
                  borderLeftWidth: 2,
                  borderColor: colors.border,
                  backgroundColor: colors["surface-soft"],
                  gap: 6,
                }}
              >
                <Muted
                  style={{
                    fontSize: 11,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                  }}
                >
                  {t("Message from {{name}}", { name: invite.inviter_name })}
                </Muted>
                <Label style={{ fontStyle: "italic" }}>{invite.message}</Label>
              </View>
            ) : null}
            {declining ? (
              <>
                <Field
                  label={t("Reason (optional)")}
                  value={reason}
                  onChangeText={setReason}
                  maxLength={500}
                  editable={!busy}
                />
                <Button
                  label={t("Decline invitation")}
                  loading={busy}
                  onPress={() => void act("decline")}
                />
                <Button
                  secondary
                  label={t("Back")}
                  disabled={busy}
                  onPress={() => setDeclining(false)}
                />
              </>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  gap: 12,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Button
                  style={{ flex: 1 }}
                  secondary
                  label={t("Decline")}
                  disabled={busy}
                  onPress={() => setDeclining(true)}
                />
                <Button
                  style={{ flex: 1 }}
                  label={t(
                    user
                      ? "Accept invitation"
                      : invite.user.needs_signup
                        ? "Sign up & accept"
                        : "Sign in & accept",
                  )}
                  loading={busy}
                  onPress={() => void act("accept")}
                />
              </View>
            )}
            <Muted style={{ fontSize: 11, textAlign: "center" }}>
              {t("This invitation expires on {{date}}", {
                date: new Date(invite.expires_at).toLocaleDateString(locale),
              })}
            </Muted>
          </View>
        )}
        {!done ? (
          <Button
            variant={unavailable ? "primary" : "outline"}
            label={t(user ? "Back to workspace" : "Back to sign in")}
            disabled={busy}
            onPress={() => {
              void rememberInvite(null)
                .then(() => router.replace(user ? "/organizations" : "/login"))
                .catch((e) =>
                  setError(errorText(e, t("Unable to save. Try again."))),
                );
            }}
          />
        ) : null}
      </Card>
    </AuthLayout>
  );
}
