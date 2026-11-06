import { useOrganization } from "../lib/organizations";
import { Choice, type ChoiceItem } from "./Choice";
import { api, useSession } from "../lib/session";
export type EntityChoice = ChoiceItem & { record?: Record<string, unknown> };
export function ApiChoice({
  label,
  url,
  value,
  onChange,
  params = {},
  disabled = false,
  emptyLabel,
  excludeIds = [],
}: {
  label: string;
  url: string;
  value: EntityChoice | null;
  onChange: (v: EntityChoice) => void;
  params?: Record<string, unknown>;
  disabled?: boolean;
  emptyLabel?: string;
  excludeIds?: string[];
}) {
  const userId=useSession(s=>s.user?.id), orgId=useOrganization(s=>s.organization?.id);
  return (
    <Choice
      label={label}
      placeholder={emptyLabel}
      value={value}
      onChange={onChange}
      disabled={disabled}
      queryKey={["org",orgId,userId,"entity-choice", url, params, emptyLabel, excludeIds]}
      load={async (search, page) => {
        const { data } = await api.get(url, {
          params: { ...params, search, page, pageSize: 25, page_size: 25 },
        });
        const rows = (
          Array.isArray(data) ? data : (data.items ?? [])
        ) as Record<string, unknown>[];
        return {
          items: [...(emptyLabel && page === 1 && !search ? [{id:"",label:emptyLabel}] : []), ...rows.filter(r => !excludeIds.includes(String(r.id))).map((r) => {
            const u = (r.user ?? r) as Record<string, unknown>;
            return {
              id: String(r.id),
              label: String(
                r.name ??
                  r.company_name ??
                  [u.first_name, u.last_name].filter(Boolean).join(" "),
              ),
              record: r,
            };
          })],
          has_more: Array.isArray(data)
            ? false
            : (data.has_more ??
              page * (data.page_size ?? data.pageSize ?? 25) < data.total),
        };
      }}
    />
  );
}
