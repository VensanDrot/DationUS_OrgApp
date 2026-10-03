import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) =>
  JSON.parse(readFileSync(new URL("../" + p, import.meta.url), "utf8"));
test("every navigation label is translated in all three languages", () => {
  const modules = read("src/lib/modules.json");
  const en = read("src/locales/en.json");
  for (const lang of ["en", "es", "ru"]) {
    const dict = read(`src/locales/${lang}.json`);
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(en).sort());
    for (const m of modules) {
      assert.ok(dict[m.title]);
      assert.ok(dict[m.group]);
    }
  }
});
test("financial reports retain both permissions and organization-wide modules retain scope", () => {
  const modules = read("src/lib/modules.json");
  for (const path of ["/worker-earnings", "/recovery-report"])
    assert.deepEqual(modules.find((m) => m.path === path).permissions, [
      "VIEW_BILLING",
      "VIEW_BOOKINGS",
    ]);
  for (const path of ["/categories", "/intake-forms"])
    assert.equal(modules.find((m) => m.path === path).organizationWide, true);
  assert.equal(new Set(modules.map((m) => m.id)).size, modules.length);
});
test("theme preserves web identity in both modes", () => {
  const tokens = read("src/design/tokens.json");
  assert.equal(tokens.dark.page, "#070b16");
  assert.equal(tokens.light.page, "#f4f6f9");
  assert.deepEqual(
    Object.keys(tokens.dark).sort(),
    Object.keys(tokens.light).sort(),
  );
});
