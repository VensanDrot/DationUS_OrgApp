/* global __dirname */
// Temporary bridge for query-string 7 + the security-fixed ESM decoder.
// Remove with the scoped override when Expo Router supports a newer query-string.
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { createHash } = require('node:crypto');
const rootRequire = createRequire(path.join(__dirname, '../package.json'));
const routerRequire = createRequire(rootRequire.resolve('expo-router/package.json'));
const entry = routerRequire.resolve('query-string');
const queryRequire = createRequire(entry);
const metadata = JSON.parse(fs.readFileSync(path.join(path.dirname(entry), 'package.json'), 'utf8'));
const decoderEntry = queryRequire.resolve('decode-uri-component');
const decoderMetadata = JSON.parse(fs.readFileSync(path.join(path.dirname(decoderEntry), 'package.json'), 'utf8'));
if (metadata.version !== '7.1.3' || decoderMetadata.version !== '0.5.0') {
  throw new Error('Review the query-string compatibility patch after dependency changes.');
}
const original = "const decodeComponent = require('decode-uri-component');";
const patched = "const decodeComponent = require('decode-uri-component').default;";
const source = fs.readFileSync(entry, 'utf8');
const pristine = source.includes(patched) ? source.replace(patched, original) : source;
if (createHash('sha256').update(pristine).digest('hex') !== 'caa3f2c8b45dfe1e91db22ae10743af68de8d96f26515132bb52485ec0f037fa') {
  throw new Error('Unexpected query-string source: refusing to patch.');
}
if (typeof queryRequire('decode-uri-component').default !== 'function') {
  throw new Error('The patched decoder is not compatible with this Node runtime.');
}
if (source === pristine) fs.writeFileSync(entry, source.replace(original, patched));
console.log('Verified query-string 7.1.3 / decode-uri-component 0.5.0 compatibility patch.');
