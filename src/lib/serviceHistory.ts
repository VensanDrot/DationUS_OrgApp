// Presentation rules shared with the Org website service audit history.
export interface ServiceHistoryRow {
  id: string;
  service_id: string;
  action: string;
  changed_by: string | null;
  actor: { id: string; first_name: string; last_name: string } | null;
  references: {
    branches: { id: string; name: string }[];
    workers: { id: string; first_name: string; last_name: string }[];
    categories: { id: string; name: string }[];
    services: { id: string; name: string }[];
  };
  reason: string | null;
  changes: unknown;
  changed_at: string;
}

type JsonObject = Record<string, unknown>;
type ChangeLine = { label: string; from?: string; to?: string; value?: string };

const isObject = (value: unknown): value is JsonObject =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));
const asObject = (value: unknown) => (isObject(value) ? value : {});
const asText = (value: unknown) => (typeof value === "string" ? value : "");
const titleCase = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const actionMeta: Record<string, { label: string }> = {
  CREATED: { label: "Service created" },
  UPDATED: { label: "Service details updated" },
  ACTIVATED: { label: "Service activated" },
  DEACTIVATED: { label: "Service deactivated" },
  DELETED: { label: "Service retired" },
  CATEGORY_CHANGED: { label: "Category changed" },
  PRICE_CHANGED: { label: "Price changed" },
  WORKER_ADDED: { label: "Worker assigned" },
  WORKER_ACTIVATED: { label: "Worker offering activated" },
  WORKER_DEACTIVATED: { label: "Worker offering deactivated" },
  WORKER_UPDATED: { label: "Worker service settings changed" },
  WORKER_REMOVED: { label: "Worker removed" },
  BRANCH_ADDED: { label: "Branch assigned" },
  BRANCH_ACTIVATED: { label: "Branch offering activated" },
  BRANCH_DEACTIVATED: { label: "Branch offering deactivated" },
  BRANCH_UPDATED: { label: "Branch service settings changed" },
  BRANCH_REMOVED: { label: "Branch removed" },
};

const addonMeta: Record<string, { label: string }> = {
  ADDON_CREATED: { label: "Add-on created" },
  ADDON_UPDATED: { label: "Add-on terms changed" },
  ADDONS_COPIED: { label: "Add-ons copied" },
  ADDON_RETIRED: { label: "Add-on retired" },
  ADDON_BRANCH_SETTING_CHANGED: { label: "Branch add-on settings changed" },
  ADDON_WORKER_SETTING_CHANGED: { label: "Worker add-on settings changed" },
};

const fieldLabels: Record<string, string> = {
  name: "Name",
  description: "Description",
  category_id: "Category",
  duration_minutes: "Duration",
  duration_notes: "Duration note",
  duration_override_minutes: "Duration",
  buffer_before_minutes: "Buffer before",
  buffer_after_minutes: "Buffer after",
  buffer_before_override_minutes: "Buffer before",
  buffer_after_override_minutes: "Buffer after",
  price_cents: "Price",
  price_upper_cents: "Maximum displayed price",
  price_override_cents: "Price",
  currency: "Currency",
  price_display_mode: "Price display",
  is_active: "Status",
  is_available: "Availability",
  is_public: "Customer visibility",
  accepts_tips: "Tips",
  skill_level: "Skill level",
  min_advance_minutes: "Minimum booking notice",
  max_advance_days: "Maximum advance booking",
  daily_limit_per_worker: "Daily worker limit",
  daily_limit_override: "Daily worker limit",
  no_show_fee: "No-show fee",
  no_show_fee_override: "No-show fee",
  customer_payment_policy_override: "Payment policy",
  stripe_tax_code: "Stripe tax code",
  sort_order: "Display order",
};

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(cents / 100);

const referenceName = (
  row: ServiceHistoryRow,
  kind: keyof ServiceHistoryRow["references"],
  id: unknown,
) => {
  if (typeof id !== "string") return null;
  const reference = row.references?.[kind]?.find((item) => item.id === id);
  if (!reference) return null;
  if ("name" in reference) return reference.name;
  return [reference.first_name, reference.last_name].filter(Boolean).join(" ");
};

const formatValue = (
  field: string,
  value: unknown,
  row: ServiceHistoryRow,
  currency: string,
) => {
  if (value == null || value === "") {
    return field.includes("override") || field === "is_available"
      ? "Inherited"
      : "None";
  }
  if (field === "category_id")
    return referenceName(row, "categories", value) ?? "Uncategorized";
  if (field === "is_active") return value ? "Active" : "Inactive";
  if (field === "is_available") return value ? "Offered" : "Not offered";
  if (field === "is_public")
    return value ? "Visible to customers" : "Hidden from customers";
  if (field === "accepts_tips") return value ? "Accepted" : "Not accepted";
  if (field.includes("price") && field.endsWith("_cents"))
    return money(Number(value), currency);
  if (field === "no_show_fee" || field === "no_show_fee_override")
    return money(Math.round(Number(value) * 100), currency);
  if (
    field.includes("duration") ||
    field.includes("buffer") ||
    field === "min_advance_minutes"
  )
    return `${value} min`;
  if (field === "max_advance_days") return `${value} days`;
  if (field === "daily_limit_per_worker" || field === "daily_limit_override")
    return `${value} per day`;
  if (field === "customer_payment_policy_override")
    return isObject(value) ? "Custom policy" : String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return "Custom settings";
  return typeof value === "string" && value.includes("_")
    ? titleCase(value)
    : String(value);
};

const changedFields = (
  before: JsonObject,
  after: JsonObject,
  row: ServiceHistoryRow,
  currency: string,
  fields = [...new Set([...Object.keys(before), ...Object.keys(after)])],
) =>
  fields
    .filter(
      (field) =>
        JSON.stringify(before[field] ?? null) !==
        JSON.stringify(after[field] ?? null),
    )
    .filter((field) => fieldLabels[field])
    .map((field) => ({
      label: fieldLabels[field],
      from: formatValue(field, before[field], row, currency),
      to: formatValue(field, after[field], row, currency),
    }));

const diffLines = (
  diff: JsonObject,
  row: ServiceHistoryRow,
  currency: string,
) =>
  Object.entries(diff).flatMap(([field, value]) => {
    if (
      !fieldLabels[field] ||
      !isObject(value) ||
      !("from" in value || "to" in value)
    )
      return [];
    return [
      {
        label: fieldLabels[field],
        from: formatValue(field, value.from, row, currency),
        to: formatValue(field, value.to, row, currency),
      },
    ];
  });

export function serviceEventPresentation(
  row: ServiceHistoryRow,
  currency: string,
) {
  const changes = asObject(row.changes);
  const customChange = asText(changes.change);
  const meta = addonMeta[customChange] ??
    actionMeta[row.action] ?? { label: titleCase(row.action) };
  const scope: string[] = [];
  let lines: ChangeLine[] = [];

  const embeddedAddon = asObject(changes.addon);
  const embeddedBranch = asObject(changes.branch);
  const embeddedWorker = asObject(changes.worker);
  const addonName =
    asText(embeddedAddon.name) ||
    asText(asObject(changes.after).name) ||
    asText(asObject(changes.before).name);
  const branchName =
    asText(embeddedBranch.name) ||
    referenceName(row, "branches", changes.branch_id);
  const workerName =
    [asText(embeddedWorker.first_name), asText(embeddedWorker.last_name)]
      .filter(Boolean)
      .join(" ") || referenceName(row, "workers", changes.worker_id);
  if (addonName) scope.push(addonName);
  if (branchName) scope.push(branchName);
  if (workerName) scope.push(workerName);

  if (customChange === "ADDON_CREATED" || customChange === "ADDON_RETIRED") {
    lines = ["description", "duration_minutes", "price_cents", "is_active"]
      .filter((field) => embeddedAddon[field] != null)
      .map((field) => ({
        label: fieldLabels[field],
        value: formatValue(
          field,
          embeddedAddon[field],
          row,
          asText(embeddedAddon.currency) || currency,
        ),
      }));
  } else if (customChange === "ADDON_UPDATED") {
    const before = asObject(changes.before);
    const after = asObject(changes.after);
    lines = changedFields(
      before,
      after,
      row,
      asText(after.currency) || asText(before.currency) || currency,
    );
  } else if (
    customChange === "ADDON_BRANCH_SETTING_CHANGED" ||
    customChange === "ADDON_WORKER_SETTING_CHANGED"
  ) {
    lines = changedFields(
      asObject(changes.before),
      asObject(changes.after),
      row,
      currency,
      ["is_available", "duration_override_minutes", "price_override_cents"],
    );
    if (!Object.keys(asObject(changes.after)).length) {
      lines = [{ label: "Settings", value: "Restored inherited defaults" }];
    }
  } else if (
    customChange === "ADDONS_COPIED" &&
    Array.isArray(changes.addons)
  ) {
    const names = changes.addons
      .map((addon) => asText(asObject(addon).name))
      .filter(Boolean);
    const source = referenceName(row, "services", changes.source_service_id);
    if (source) scope.push(`From ${source}`);
    lines = [{ label: `Add-ons (${names.length})`, value: names.join(", ") }];
  } else if (row.action === "PRICE_CHANGED") {
    const branch = referenceName(row, "branches", changes.branch_id);
    const worker = referenceName(row, "workers", changes.worker_id);
    if (branch && !scope.includes(branch)) scope.push(branch);
    if (worker && !scope.includes(worker)) scope.push(worker);
    if (!branch && !worker) scope.push("Service default");
    lines = [
      {
        label: "Price",
        from:
          changes.from_cents == null
            ? "Not set"
            : money(Number(changes.from_cents), currency),
        to: money(Number(changes.to_cents), currency),
      },
    ];
  } else if (row.action === "CREATED") {
    lines = [
      "duration_minutes",
      "price_cents",
      "accepts_tips",
      "daily_limit_per_worker",
    ]
      .filter((field) => changes[field] != null)
      .map((field) => ({
        label: fieldLabels[field],
        value: formatValue(field, changes[field], row, currency),
      }));
    const branchNames = Array.isArray(changes.branch_ids)
      ? changes.branch_ids
          .map((id) => referenceName(row, "branches", id))
          .filter(Boolean)
      : [];
    const workerNames = Array.isArray(changes.worker_ids)
      ? changes.worker_ids
          .map((id) => referenceName(row, "workers", id))
          .filter(Boolean)
      : [];
    if (branchNames.length)
      lines.push({ label: "Branches", value: branchNames.join(", ") });
    if (workerNames.length)
      lines.push({ label: "Workers", value: workerNames.join(", ") });
  } else {
    const diff = isObject(changes.diff) ? changes.diff : changes;
    lines = diffLines(diff, row, currency);
    if (
      (row.action === "BRANCH_ADDED" || row.action === "WORKER_ADDED") &&
      !lines.length
    ) {
      const settings =
        row.action === "BRANCH_ADDED"
          ? [
              "duration_override_minutes",
              "buffer_before_override_minutes",
              "buffer_after_override_minutes",
              "daily_limit_override",
              "no_show_fee_override",
            ]
          : [
              "skill_level",
              "duration_override_minutes",
              "buffer_before_override_minutes",
              "buffer_after_override_minutes",
              "daily_limit_override",
              "no_show_fee_override",
            ];
      lines = settings
        .filter((field) => changes[field] != null)
        .map((field) => ({
          label: fieldLabels[field],
          value: formatValue(field, changes[field], row, currency),
        }));
      if (!lines.length)
        lines = [{ label: "Settings", value: "Using service defaults" }];
    }
    if (
      row.action === "BRANCH_REMOVED" &&
      typeof changes.removed_worker_attachment_count === "number"
    ) {
      lines.push({
        label: "Worker assignments removed",
        value: String(changes.removed_worker_attachment_count),
      });
    }
  }

  return { ...meta, scope, lines };
}

/** Older audit entries kept their reason in the changes object. */
export function serviceEventReason(row: Pick<ServiceHistoryRow, "reason" | "changes">): string {
  return row.reason || asText(asObject(row.changes).reason);
}
