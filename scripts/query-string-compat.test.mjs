import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
const require = createRequire(import.meta.url);
const routerRequire = createRequire(require.resolve('expo-router/package.json'));
const queryEntry = routerRequire.resolve('query-string');
const query = routerRequire('query-string');
const patch = readFileSync(new URL('./patch-query-string.cjs', import.meta.url), 'utf8');

test('router query dependency decodes Unicode, repeated values, plus signs and encoded URLs', () => {
  const values = { name: 'José 🗓', branch: ['one', 'two'], next: '/bookings/123?tab=payments', token: 'a+b/c=' };
  assert.deepEqual({ ...query.parse(query.stringify(values)) }, values);
  assert.deepEqual({ ...query.parse('name=Jane+Doe&empty=&flag') }, { name: 'Jane Doe', empty: '', flag: null });
  assert.equal(query.parse('x=%E0%A4%A&y=%FE%FF').x, '%E0%A4%A');
  assert.equal(query.parse('x=%E0%A4%A&y=%FE%FF').y, '\uFFFD\uFFFD');
});

test('query URL parsing preserves fragments and does not pollute prototypes', () => {
  const parsed = query.parseUrl('https://example.test/invite/token?org=luxe#details', { parseFragmentIdentifier: true });
  assert.equal(parsed.url, 'https://example.test/invite/token');
  assert.equal(parsed.query.org, 'luxe');
  assert.equal(parsed.fragmentIdentifier, 'details');
  const result = query.parse('__proto__=bad&constructor=bad');
  assert.equal(Object.getPrototypeOf(result), null);
  assert.equal({}.polluted, undefined);
});

test('malformed percent runs finish within a bounded child-process timeout', () => {
  const result = spawnSync(process.execPath, ['-e', `const q=require(${JSON.stringify(queryEntry)}); const value='%FF'.repeat(20000); if(q.parse('x='+value).x!==value) process.exit(1);`], { timeout: 5000, encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});

function fixture(run) {
  const root = mkdtempSync(path.join(tmpdir(), 'dation-query-compat-'));
  try {
    for (const dir of ['scripts', 'node_modules/expo-router', 'node_modules/query-string', 'node_modules/decode-uri-component']) mkdirSync(path.join(root, dir), { recursive: true });
    writeFileSync(path.join(root, 'package.json'), '{}');
    writeFileSync(path.join(root, 'scripts/patch-query-string.cjs'), patch);
    writeFileSync(path.join(root, 'node_modules/expo-router/package.json'), '{}');
    writeFileSync(path.join(root, 'node_modules/query-string/package.json'), '{"version":"7.1.3","main":"index.js"}');
    writeFileSync(path.join(root, 'node_modules/decode-uri-component/package.json'), '{"version":"0.5.0","main":"index.js"}');
    writeFileSync(path.join(root, 'node_modules/decode-uri-component/index.js'), 'exports.default = value => value;');
    const entry = path.join(root, 'node_modules/query-string/index.js');
    writeFileSync(entry, readFileSync(queryEntry, 'utf8').replace("require('decode-uri-component').default", "require('decode-uri-component')"));
    const apply = () => spawnSync(process.execPath, [path.join(root, 'scripts/patch-query-string.cjs')], { encoding: 'utf8' });
    run({ root, entry, apply });
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('compatibility patch applies once and is repeatable', () => fixture(({ entry, apply }) => {
  assert.equal(apply().status, 0);
  const first = readFileSync(entry, 'utf8');
  assert.match(first, /require\('decode-uri-component'\)\.default/);
  assert.equal(apply().status, 0);
  assert.equal(readFileSync(entry, 'utf8'), first);
}));

test('compatibility patch refuses changed source without writing', () => fixture(({ entry, apply }) => {
  const changed = readFileSync(entry, 'utf8') + '\n// unexpected change';
  writeFileSync(entry, changed);
  assert.notEqual(apply().status, 0);
  assert.equal(readFileSync(entry, 'utf8'), changed);
}));

test('compatibility patch refuses an unreviewed dependency version', () => fixture(({ root, entry, apply }) => {
  const before = readFileSync(entry, 'utf8');
  writeFileSync(path.join(root, 'node_modules/decode-uri-component/package.json'), '{"version":"0.6.0","main":"index.js"}');
  assert.notEqual(apply().status, 0);
  assert.equal(readFileSync(entry, 'utf8'), before);
}));

test('real Expo Router navigation parser uses the patched query dependency', () => {
  const { getStateFromPath } = require('expo-router/build/react-navigation/core/getStateFromPath');
  const state = getStateFromPath('/bookings/123?tab=payments&name=Jos%C3%A9&bad=%FF', { screens: { Booking: 'bookings/:id' } });
  assert.equal(state.routes[0].name, 'Booking');
  assert.deepEqual(state.routes[0].params, { id: '123', tab: 'payments', name: 'José', bad: '%FF' });
});
