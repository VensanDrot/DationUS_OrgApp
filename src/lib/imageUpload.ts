export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export type ImageMetadata = {
  mime_type: string;
  file_name: string;
  file_size: number;
};
export type ImageTarget = {
  entity_type:
    "USER" | "ORG" | "SERVICE" | "BRANCH" | "WORKER" | "SERVICE_CATEGORY";
  entity_id: string;
  purpose: "avatar" | "logo" | "gallery";
};
export type UploadTicket = { uploadUrl: string; fileId: string; key: string };
export function validateImage(meta: ImageMetadata) {
  if (
    !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
      meta.mime_type,
    )
  )
    throw new Error("Only JPEG, PNG, WebP and GIF images are allowed");
  if (
    !Number.isInteger(meta.file_size) ||
    meta.file_size <= 0 ||
    meta.file_size > MAX_IMAGE_BYTES
  )
    throw new Error("Choose an image between 1 byte and 5 MB.");
}
export function imageUpload(target: ImageTarget, metadata: ImageMetadata) {
  validateImage(metadata);
  const body = Object.freeze({ ...target, ...metadata });
  let ticket: UploadTicket | undefined;
  let uploaded = false,
    confirmed = false,
    confirming = false,
    busy = false;
  return {
    get confirmationPending() {
      return confirming && !confirmed;
    },
    get confirmed() {
      return confirmed;
    },
    async run(io: {
      assertAccess: () => void | Promise<void>;
      request: (body: ImageTarget & ImageMetadata) => Promise<UploadTicket>;
      put: (url: string, mime: string) => Promise<void>;
      confirm: (
        body: ImageTarget & ImageMetadata & { file_id: string; key: string },
      ) => Promise<void>;
    }) {
      if (busy) throw new Error("Upload already in progress.");
      busy = true;
      try {
        await io.assertAccess();
        if (confirmed) return;
        if (!ticket) {
          const next = await io.request(body);
          const url = new URL(next.uploadUrl);
          if (
            url.protocol !== "https:" ||
            url.username ||
            url.password ||
            !next.fileId ||
            !next.key
          )
            throw new Error("Invalid upload response.");
          ticket = next;
        }
        await io.assertAccess();
        if (!uploaded) {
          await io.put(ticket.uploadUrl, body.mime_type);
          uploaded = true;
        }
        await io.assertAccess();
        confirming = true;
        await io.confirm({ ...body, file_id: ticket.fileId, key: ticket.key });
        confirmed = true;
      } finally {
        busy = false;
      }
    },
  };
}
