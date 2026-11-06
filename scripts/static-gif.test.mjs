import test from "node:test";
import { Buffer } from "node:buffer";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const code = ts.transpileModule(
  readFileSync(new URL("../src/lib/staticGif.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext } },
).outputText;
const { assertStaticGif } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const header = [
  71, 73, 70, 56, 57, 97, 1, 0, 1, 0, 0x80, 0, 0, 0, 0, 0, 255, 255, 255,
];
const frame = [0x2c, 0, 0, 0, 0, 1, 0, 1, 0, 0, 2, 2, 0x44, 1, 0];
const bytes = (items) => new Uint8Array(items).buffer;
const check = (items, mime = "image/gif") =>
  assertStaticGif(bytes(items), mime);
test("accepts single-frame GIF87a and GIF89a", () => {
  check([...header, ...frame, 0x3b]);
  const older = [...header];
  older[4] = 55;
  check([...older, ...frame, 0x3b]);
});
test("rejects a second frame even with mislabeled MIME and without a loop extension", () => {
  for (const mime of ["image/gif", "image/png"])
    assert.throws(
      () => check([...header, ...frame, ...frame, 0x3b], mime),
      /Animated GIFs/,
    );
});
test("skips extensions and color tables instead of mistaking their bytes for frames", () => {
  const comment = [0x21, 0xfe, 3, 0x2c, 0x2c, 0x3b, 0];
  const localFrame = [
    ...frame.slice(0, 9),
    0x80,
    0x2c,
    0x2c,
    0x2c,
    0x2c,
    0x2c,
    0x2c,
    ...frame.slice(10),
  ];
  check([...header, ...comment, ...localFrame, 0x3b]);
});
test("rejects every truncation, empty GIFs and invalid block sizes without hanging", () => {
  const valid = [...header, ...frame, 0x3b];
  for (let length = 0; length < valid.length; length++)
    assert.throws(() => check(valid.slice(0, length)), /Unable to read/);
  assert.throws(() => check([...header, 0x3b]), /Unable to read/);
  assert.throws(
    () => check([...header, 0x21, 0xfe, 255, 0x3b]),
    /Unable to read/,
  );
});
test("does not interpret non-GIF formats", () => {
  assert.doesNotThrow(() => check([137, 80, 78, 71], "image/png"));
});
