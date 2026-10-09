import { api } from "../session";

export type ContentTranslationStatus =
  | "PENDING"
  | "MACHINE"
  | "MANUAL"
  | "STALE"
  | "FAILED";
export type ContentTranslation = {
  id: string;
  entity_type:
    | "ORGANIZATION"
    | "BRANCH"
    | "SERVICE_CATEGORY"
    | "SERVICE"
    | "SERVICE_ADDON"
    | "WORKER";
  entity_id: string;
  entity_label: string;
  field: string;
  source_locale: "en" | "ru" | "es";
  target_locale: "en" | "ru" | "es";
  source_text: string;
  translated_text: string | null;
  status: ContentTranslationStatus;
  provider: string | null;
  model: string | null;
  generated_at: string | null;
  manually_edited_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ContentTranslationsResponse = {
  items: ContentTranslation[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
  source_locale: "en" | "ru" | "es";
  supported_locales: readonly ("en" | "ru" | "es")[];
};

export const getContentTranslations = async (
  orgId: string,
  filters: {
    entity_type?: string;
    entity_id?: string;
    target_locale?: string;
    status?: string;
    page?: number;
  },
): Promise<ContentTranslationsResponse> => {
  const params = new URLSearchParams({
    page_size: "50",
    page: String(filters.page ?? 1),
  });
  if (filters.target_locale) params.set("target_locale", filters.target_locale);
  if (filters.status) params.set("status", filters.status);
  if (filters.entity_type) params.set("entity_type", filters.entity_type);
  if (filters.entity_id) params.set("entity_id", filters.entity_id);
  const { data } = await api.get<ContentTranslationsResponse>(
    `/orgs/${orgId}/translations?${params}`,
  );
  return data;
};

export const saveContentTranslation = async (
  orgId: string,
  translationId: string,
  translatedText: string,
) => {
  const { data } = await api.patch<ContentTranslation>(
    `/orgs/${orgId}/translations/${translationId}`,
    {
      translated_text: translatedText,
    },
  );
  return data;
};

export const retryContentTranslation = async (
  orgId: string,
  translationId: string,
) => {
  const { data } = await api.post<{ queued: true }>(
    `/orgs/${orgId}/translations/${translationId}/retry`,
  );
  return data;
};

export const retryAllContentTranslations = async (
  orgId: string,
  filters: {
    entity_type?: string;
    entity_id?: string;
    target_locale?: string;
    status?: string;
  },
) => {
  const { data } = await api.post<{
    queued: number;
    translations: number;
    preserved_manual: true;
  }>(`/orgs/${orgId}/translations/retry`, filters);
  return data;
};
