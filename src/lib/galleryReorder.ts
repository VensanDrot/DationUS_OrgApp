export type GalleryFrame = { y: number; height: number };

/** A reorder must be a permutation, never a delete or duplicate. */
export function galleryReorder(expected: string[], keys: string[]) {
  if (
    new Set(expected).size !== expected.length ||
    keys.length !== expected.length ||
    new Set(keys).size !== keys.length ||
    keys.some((key) => !expected.includes(key))
  )
    throw new Error("Photos changed. Refresh and try again.");
  return keys.every((key, index) => key === expected[index])
    ? null
    : { expected: [...expected], keys: [...keys] };
}

/** Keep the dragged row under the finger; shift its neighbours into the gap. */
export function galleryDragLayout(
  keys: string[],
  frames: Record<string, GalleryFrame>,
  key: string,
  dy: number,
) {
  const origin = frames[key];
  const first = frames[keys[0]],
    last = frames[keys[keys.length - 1]];
  if (
    !origin ||
    !first ||
    !last ||
    !Number.isFinite(dy) ||
    keys.some((k) => !frames[k])
  )
    return null;
  const offset = Math.max(
    first.y - origin.y,
    Math.min(last.y + last.height - origin.height - origin.y, dy),
  );
  const center = origin.y + origin.height / 2 + dy;
  const rest = keys.filter((k) => k !== key);
  let index = rest.findIndex((k) =>
    dy < 0
      ? center <= frames[k].y + frames[k].height / 2
      : center < frames[k].y + frames[k].height / 2,
  );
  if (index < 0) index = rest.length;
  rest.splice(index, 0, key);
  const offsets = gallerySlotOffsets(keys, frames, rest);
  offsets[key] = offset;
  return { keys: rest, offsets };
}

/** Final slot positions, independent of where the finger was released. */
export function gallerySlotOffsets(
  keys: string[],
  frames: Record<string, GalleryFrame>,
  next: string[],
) {
  const first = frames[keys[0]];
  const gap = keys.length > 1 ? frames[keys[1]].y - first.y - first.height : 0;
  let y = first.y;
  const offsets: Record<string, number> = {};
  for (const key of next) {
    offsets[key] = y - frames[key].y;
    y += frames[key].height + gap;
  }
  return offsets;
}
