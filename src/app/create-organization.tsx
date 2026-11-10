import { create as axiosCreate } from "axios";
import { pickImage, type SelectedImage } from "../lib/pickImage";
import { imageUpload, type UploadTicket } from "../lib/imageUpload";
import { ResponsiveFields } from "../components/ResponsiveFields";
import { useEffect, useRef, useState } from "react";
import { Image, View } from "react-native";
import { router, Redirect, type Href } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Screen, Card, Title, Muted, Label, Button } from "../components/ui";
import { PageHeader } from "../components/PageElements";
import { Field } from "../components/Field";
import { CheckField, OptionPicker } from "../components/WorkflowControls";
import { languages } from "../components/SettingsForms";
import { api, useSession, errorText } from "../lib/session";
import {
  useOrganization,
  type Organization,
  type WorkerOrganization,
} from "../lib/organizations";
import { useUnsavedChanges } from "../hooks/useUnsavedChanges";
import { useT } from "../lib/i18n";
import { useTheme } from "../design/theme";
const storage = axiosCreate({ timeout: 30_000, withCredentials: false });
const empty = {
  company_name: "",
  slug: "",
  business_field: "",
  custom_business_field: "",
  phone: "",
  website: "",
  email: "",
  language: "en",
};
export default function CreateOrganization() {
  const user = useSession((s) => s.user);
  if (!user) return <Redirect href="/login" />;
  if (user.legal?.acceptance_required)
    return <Redirect href="/legal-acceptance" />;
  return <Form key={user.id} />;
}
function Form() {
  const actor = useSession((s) => s.user?.id),
    flight = useRef(false),
    mounted = useRef(true),
    openFlight = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [logo, setLogo] = useState<SelectedImage | null>(null),
    [picking, setPicking] = useState(false);
  const t = useT(),
    { colors } = useTheme(),
    cache = useQueryClient(),
    access = useOrganization(),
    [form, setForm] = useState(empty),
    [slugEdited, setSlugEdited] = useState(false),
    [step, setStep] = useState(0),
    [review, setReview] = useState(false),
    [acceptedVersion, setAcceptedVersion] = useState(""),
    [created, setCreated] = useState<{
      id: string;
      company_name: string;
    } | null>(null),
    [message, setMessage] = useState(""),
    [opening, setOpening] = useState(false);
  const legal = useQuery({
    queryKey: ["legal-versions"],
    queryFn: async () =>
      (
        await api.get<{
          terms: { version: string };
          privacy: { version: string };
        }>("/legal")
      ).data,
  });
  const legalVersion = legal.data
    ? JSON.stringify([legal.data.terms.version, legal.data.privacy.version])
    : "";
  const accepted = !legal.isError && !!legalVersion && acceptedVersion === legalVersion;
  const create = useMutation({
    mutationFn: async () => {
      if (!legal.data || !accepted || !review)
        throw new Error(
          t("Accept the Terms of Use and Privacy Policy to continue."),
        );
      const { custom_business_field, ...body } = form;
      return (
        await api.post<{ id: string; company_name: string }>("/orgs", {
          ...body,
          company_name: form.company_name.trim(),
          business_field:
            form.business_field === "Other"
              ? custom_business_field.trim() || "Other"
              : form.business_field || undefined,
          phone: form.phone.trim() || undefined,
          email: form.email.trim() || undefined,
          website: form.website.trim() || undefined,
          accepted_terms_version: legal.data.terms.version,
          accepted_privacy_version: legal.data.privacy.version,
        })
      ).data;
    },
    onSuccess: async (data) => {
      if (useSession.getState().user?.id !== actor) return;
      // Creation has committed. Optional media failure must never repeat creation.
      setCreated(data);
      void cache.invalidateQueries({ queryKey: ["organizations"] });
      if (logo) {
        try {
          await imageUpload(
            { entity_type: "ORG", entity_id: data.id, purpose: "logo" },
            logo.metadata,
          ).run({
            assertAccess: () => {
              if (useSession.getState().user?.id !== actor)
                throw new Error("Access denied");
            },
            request: async (body) =>
              (await api.post<UploadTicket>("/upload/request", body)).data,
            put: async (url, mime) => {
              await storage.put(url, logo.bytes, {
                headers: { "Content-Type": mime },
              });
            },
            confirm: async (body) => {
              await api.post("/upload/confirm", body);
            },
          });
        } catch {
          if (useSession.getState().user?.id === actor)
            setMessage(
              t(
                "Organization created. The logo could not be confirmed; check it in organization settings.",
              ),
            );
        }
      }
    },
    onSettled: () => {
      flight.current = false;
    },
    onError: () => {
      setAcceptedVersion("");
      void legal.refetch();
    },
  });
  const [checking, setChecking] = useState(false);
  useUnsavedChanges(
    !created &&
      (logo !== null || JSON.stringify(form) !== JSON.stringify(empty))
      ? JSON.stringify({ form, logo: logo?.uri })
      : null,
    create.isPending || checking || picking,
  );
  const update = (key: keyof typeof empty, value: string) => {
    setForm((old) => ({ ...old, [key]: value }));
    setReview(false);
  };
  const next = async () => {
    setMessage("");
    if (step === 0) {
      if (form.company_name.trim()) setStep(1);
      return;
    }
    setChecking(true);
    try {
      const { data } = await api.get<{ available: boolean }>(
        "/orgs/slug-check",
        { params: { slug: form.slug } },
      );
      if (!data.available) {
        setMessage(t("Already taken"));
        return;
      }
      setReview(false);
      setStep(2);
    } catch (e) {
      setMessage(errorText(e, t("Unable to load. Try again.")));
    } finally {
      setChecking(false);
    }
  };
  const open = async (destination: Href) => {
    if (!created || openFlight.current) return;
    openFlight.current = true;
    const valid = () => mounted.current && useSession.getState().user?.id === actor &&
      !useSession.getState().user?.legal?.acceptance_required;
    setOpening(true);
    setMessage("");
    try {
      const { data } = await api.get<{
        orgs: Organization[];
        worker_orgs: WorkerOrganization[];
      }>("/orgs/me");
      if (!valid()) return;
      const org = data.orgs.find((o) => o.id === created.id);
      if (!org) throw new Error(t("Unable to load. Try again."));
      access.setAccess(data.orgs, data.worker_orgs);
      access.select(org);
      router.replace(destination);
    } catch (e) {
      if (valid()) setMessage(errorText(e, t("Unable to load. Try again.")));
    } finally {
      openFlight.current = false;
      if (mounted.current) setOpening(false);
    }
  };
  if (created)
    return (
      <Screen maxWidth={768}>
        <PageHeader
          title={t("Organization created")}
          description={created.company_name}
        />
        <Muted>
          {t(
            "The organization is created. Choose the most useful next step, or skip setup and return whenever you are ready.",
          )}
        </Muted>
        <Button
          variant="outline"
          label={t("Add organization logo")}
          disabled={opening || create.isPending}
          onPress={() =>
            void open({
              pathname: "/organization-settings",
              params: { tab: "general" },
            })
          }
        />
        <Button
          label={t("Add first branch")}
          disabled={opening || create.isPending}
          onPress={() => void open("/branch/new")}
        />
        <Button
          label={t("Set up payments & tax")}
          loading={opening}
          onPress={() =>
            void open({
              pathname: "/organization-settings",
              params: { tab: "payments" },
            })
          }
        />
        <Button
          variant="outline"
          label={t("Skip for now and open dashboard")}
          disabled={opening || create.isPending}
          onPress={() => void open("/dashboard")}
        />
        {message && <Label accessibilityRole="alert">{message}</Label>}
      </Screen>
    );
  return (
    <Screen maxWidth={768}>
      <PageHeader
        title={t(
          access.organizations.length
            ? "Add another organization"
            : "Set up your organization",
        )}
        description={t(
          "Start with the essentials. Branches, services, staff, policies, and payments are configured after creation.",
        )}
      />
      <View style={{ flexDirection: "row", gap: 12 }}>
        {["Business", "Booking details", "Review"].map((label, i) => (
          <View key={label} style={{ flex: 1, gap: 8 }}>
            <View
              style={{
                height: 4,
                borderRadius: 2,
                backgroundColor: i <= step ? colors.brand : colors.border,
              }}
            />
            <Label
              style={{ color: step === i ? colors.text : colors["text-muted"] }}
            >
              {t(label)}
            </Label>
          </View>
        ))}
      </View>
      {step === 0 && (
        <Card>
          <Label>{t("Organization logo")}</Label>
          <View
            style={{
              alignItems: "center",
              padding: 20,
              gap: 12,
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: colors.border,
              borderRadius: 12,
            }}
          >
            {logo ? (
              <Image
                source={{ uri: logo.uri }}
                style={{ width: 96, height: 96, borderRadius: 16 }}
                accessibilityLabel={t("Organization logo")}
              />
            ) : null}
            <Button
              variant="outline"
              label={t(logo ? "Change photo" : "Choose logo")}
              loading={picking}
              disabled={create.isPending}
              onPress={async () => {
                if (picking || flight.current) return;
                setPicking(true);
                try {
                  const picked = await pickImage();
                  if (picked && useSession.getState().user?.id === actor)
                    setLogo(picked);
                } catch (e) {
                  setMessage(errorText(e, t("Unable to load. Try again.")));
                } finally {
                  setPicking(false);
                }
              }}
            />
            <Muted>{t("JPG, PNG, WebP or static GIF — max 5 MB.")}</Muted>
            {logo ? (
              <Button
                variant="ghost"
                label={t("Remove")}
                disabled={picking || create.isPending}
                onPress={() => setLogo(null)}
              />
            ) : null}
          </View>
          <ResponsiveFields columns={2}>
            <Field
              label={t("Business name")}
              value={form.company_name}
              maxLength={255}
              onChangeText={(v) => {
                setForm({
                  ...form,
                  company_name: v,
                  slug: slugEdited
                    ? form.slug
                    : v
                        .toLowerCase()
                        .trim()
                        .replace(/[^a-z0-9\s-]/g, "")
                        .replace(/\s+/g, "-")
                        .replace(/-+/g, "-")
                        .slice(0, 50),
                });
                setReview(false);
              }}
            />
            <OptionPicker
              label={t("Business type")}
              value={form.business_field}
              onChange={(v) => update("business_field", v)}
              options={[
                "",
                "Beauty & Wellness",
                "Barbershop",
                "Medical & Dental",
                "Fitness & Gym",
                "Auto & Mechanic",
                "Spa & Massage",
                "Tattoo & Piercing",
                "Pet Care",
                "Other",
              ].map((value) => ({ value, label: t(value || "Not set") }))}
            />
            {form.business_field === "Other" && (
              <Field
                label={t("Business type")}
                value={form.custom_business_field}
                maxLength={255}
                onChangeText={(v) => update("custom_business_field", v)}
              />
            )}
            <Field
              label={t("Phone")}
              value={form.phone}
              keyboardType="phone-pad"
              maxLength={20}
              onChangeText={(v) => update("phone", v)}
            />
            <Field
              label={t("Business email")}
              value={form.email}
              keyboardType="email-address"
              autoCapitalize="none"
              maxLength={255}
              onChangeText={(v) => update("email", v)}
            />
            <Field
              label={t("Website")}
              value={form.website}
              keyboardType="url"
              autoCapitalize="none"
              maxLength={255}
              onChangeText={(v) => update("website", v)}
            />
          </ResponsiveFields>
        </Card>
      )}
      {step === 1 && (
        <Card>
          <Title>{t("Public URL")}</Title>
          <Field
            label={t("Subdomain")}
            value={form.slug}
            autoCapitalize="none"
            maxLength={50}
            editable={!checking}
            onChangeText={(v) => {
              setSlugEdited(true);
              update("slug", v.toLowerCase().replace(/[^a-z0-9-]/g, ""));
            }}
          />
          <Muted>{form.slug}.dation.us</Muted>
          <OptionPicker
            label={t("Primary content language")}
            value={form.language}
            onChange={(v) => update("language", v)}
            options={languages.map((o) => ({ ...o, label: t(o.label) }))}
          />
          <Muted>
            {t(
              "Write business content in this language. Changing it queues fresh translations for all supported languages.",
            )}
          </Muted>
        </Card>
      )}
      {step === 2 && (
        <Card>
          <Title>{t("Review organization details")}</Title>
          {Object.entries(form)
            .filter(([key, v]) => v && key !== "custom_business_field")
            .map(([key, value]) => (
              <View key={key}>
                <Muted>
                  {t(
                    (
                      {
                        company_name: "Business name",
                        slug: "Public URL",
                        business_field: "Business type",
                        phone: "Phone",
                        website: "Website",
                        email: "Business email",
                        language: "Primary content language",
                      } as Record<string, string>
                    )[key],
                  )}
                </Muted>
                <Label>
                  {key === "slug"
                    ? value + ".dation.us"
                    : key === "language"
                      ? t(languages.find((language) => language.value === value)?.label ?? value)
                      : key === "business_field"
                        ? value === "Other" ? form.custom_business_field || t("Other") : t(value)
                        : value}
                </Label>
              </View>
            ))}
          <CheckField
            label={t(
              "I reviewed the organization details and they are correct.",
            )}
            value={review}
            disabled={create.isPending}
            onChange={setReview}
          />
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button
              variant="ghost"
              label={t("Terms of Use")}
              onPress={() => router.push("/legal/terms")}
            />
            <Button
              variant="ghost"
              label={t("Privacy Policy")}
              onPress={() => router.push("/legal/privacy")}
            />
          </View>
          <CheckField
            label={t("I accept the Terms of Use and Privacy Policy.")}
            value={accepted}
            disabled={create.isPending || !legal.data || legal.isError}
            onChange={(value) => setAcceptedVersion(value ? legalVersion : "")}
          />
          {legal.error && (
            <Button
              variant="outline"
              label={t("Retry")}
              onPress={() => void legal.refetch()}
            />
          )}
        </Card>
      )}
      {(message || create.error) && (
        <Label accessibilityRole="alert">
          {message || errorText(create.error, t("Unable to save. Try again."))}
        </Label>
      )}
      <View style={{ flexDirection: "row", gap: 12 }}>
        {step > 0 && (
          <Button
            variant="outline"
            label={t("Back")}
            disabled={create.isPending || checking}
            onPress={() => setStep(step - 1)}
          />
        )}
        <Button
          label={t(step === 2 ? "Create organization" : "Continue")}
          loading={checking || create.isPending}
          disabled={
            picking ||
            create.isPending ||
            (step === 2
              ? !review || !accepted || !legal.data
              : step === 0
                ? !form.company_name.trim()
                : !/^[a-z0-9-]{3,50}$/.test(form.slug))
          }
          onPress={() => {
            if (flight.current || picking) return;
            if (step === 2) {
              flight.current = true;
              create.mutate();
            } else void next();
          }}
        />
      </View>
    </Screen>
  );
}
