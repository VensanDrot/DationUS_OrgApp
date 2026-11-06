import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const sections = read('../src/design/helpContent.json');
for (const locale of ['es', 'ru']) test(`documentation has complete ${locale} text and matching emphasis`, () => {
 const catalog = read(`../src/locales/${locale}.json`);
 for (const section of sections) {
  for (const key of [section.title, section.summary, ...section.paragraphs.map(p => p.text)]) {
   assert.ok(catalog[key], `Missing translation: ${key}`);
   assert.notEqual(catalog[key], key, `English fallback: ${key}`);
  }
  for (const paragraph of section.paragraphs) for (const phrase of paragraph.emphasis ?? []) {
   assert.ok(catalog[paragraph.text].includes(catalog[`docs.emphasis.${phrase}`]), `Missing emphasis in ${paragraph.text}: ${phrase}`);
  }
 }
});
