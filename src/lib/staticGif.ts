// GIF block framing: https://www.w3.org/Graphics/GIF/spec-gif89a.txt
// Count image descriptors, not byte patterns inside compressed data/comments.
// This is a bounded preflight only; the server still validates and decodes images.
export function assertStaticGif(buffer: ArrayBuffer, mime: string): void {
  const bytes = new Uint8Array(buffer);
  const header = String.fromCharCode(...bytes.subarray(0, 6));
  if (header !== "GIF87a" && header !== "GIF89a") {
    if (mime === "image/gif")
      throw new Error("Unable to read this image. Choose another file.");
    return;
  }
  const invalid = () =>
    new Error("Unable to read this image. Choose another file.");
  let offset = 6;
  const skip = (size: number) => {
    if (offset + size > bytes.length) throw invalid();
    offset += size;
  };
  const read = () => {
    if (offset >= bytes.length) throw invalid();
    return bytes[offset++];
  };
  const table = (packed: number) => {
    if (packed & 0x80) skip(3 * (1 << ((packed & 7) + 1)));
  };
  const blocks = () => {
    for (let size = read(); size; size = read()) skip(size);
  };
  skip(7); // Logical screen descriptor.
  table(bytes[10]);
  let frames = 0;
  while (offset < bytes.length) {
    const block = read();
    if (block === 0x3b) {
      if (frames !== 1) throw invalid();
      return;
    }
    if (block === 0x21) {
      read(); // Extension label; each extension is a series of sub-blocks.
      blocks();
    } else if (block === 0x2c) {
      if (++frames > 1)
        throw new Error(
          "Animated GIFs are not supported. Choose a still image.",
        );
      skip(9);
      table(bytes[offset - 1]);
      read(); // LZW minimum code size.
      blocks();
    } else throw invalid();
  }
  throw invalid(); // Missing trailer or truncated sub-block.
}
