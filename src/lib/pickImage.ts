import {
  launchImageLibraryAsync,
  UIImagePickerPreferredAssetRepresentationMode,
} from "expo-image-picker";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import {
  validateImage,
  MAX_IMAGE_BYTES,
  type ImageMetadata,
} from "./imageUpload";
import { assertStaticGif } from "./staticGif";
export type SelectedImage = {
  uri: string;
  bytes: ArrayBuffer;
  metadata: ImageMetadata;
};
export async function pickImage(): Promise<SelectedImage | null> {
  const result = await launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: false,
    allowsEditing: false,
    quality: 1,
    preferredAssetRepresentationMode:
      UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  let uri = asset.uri;
  let file = Platform.OS === "web" ? asset.file : new File(uri);
  if (!file) throw new Error("Unable to read this image. Choose another file.");
  let mime = (asset.mimeType || file.type || "").toLowerCase();
  let name = asset.fileName || "image";
  const heic =
    [
      "image/heic",
      "image/heif",
      "image/heic-sequence",
      "image/heif-sequence",
    ].includes(mime) ||
    ((!mime || mime === "application/octet-stream") &&
      /\.hei[cf]$/i.test(name));
  // Compatible iOS selections can already be JPEG. Preserve accepted formats,
  // including PNG transparency and static GIFs, without recompressing them.
  if (
    Platform.OS !== "web" &&
    (heic || (mime === "image/jpeg" && file.size > MAX_IMAGE_BYTES))
  ) {
    if (
      !Number.isInteger(file.size) ||
      file.size <= 0 ||
      file.size > 32 * 1024 * 1024 ||
      !Number.isFinite(asset.width) ||
      !Number.isFinite(asset.height) ||
      asset.width <= 0 ||
      asset.height <= 0 ||
      asset.width * asset.height > 64_000_000
    )
      throw new Error(
        "This photo is too large to process. Choose a smaller image.",
      );
    try {
      const { ImageManipulator, SaveFormat } =
        await import("expo-image-manipulator");
      const context = ImageManipulator.manipulate(uri);
      let rendered: Awaited<ReturnType<typeof context.renderAsync>> | undefined;
      try {
        if (Math.max(asset.width, asset.height) > 2048)
          context.resize(
            asset.width >= asset.height ? { width: 2048 } : { height: 2048 },
          );
        rendered = await context.renderAsync();
        const converted = await rendered.saveAsync({
          format: SaveFormat.JPEG,
          compress: 0.9,
        });
        uri = converted.uri;
      } finally {
        rendered?.release();
        context.release();
      }
    } catch {
      throw new Error(
        "Unable to convert this photo. Choose a JPEG or PNG image.",
      );
    }
    file = new File(uri);
    mime = "image/jpeg";
    name = (name.replace(/\.[^.]+$/, "") || "image").slice(0, 251) + ".jpg";
  }
  const metadata = {
    mime_type: mime,
    file_name: name.replace(/[\\/\x00-\x1f]/g, "_").slice(0, 255),
    file_size: file.size,
  };
  validateImage(metadata);
  const bytes = await file.arrayBuffer();
  validateImage({ ...metadata, file_size: bytes.byteLength });
  if (bytes.byteLength !== metadata.file_size)
    throw new Error("Unable to read this image. Choose another file.");
  assertStaticGif(bytes, mime);
  return { uri, bytes, metadata };
}
