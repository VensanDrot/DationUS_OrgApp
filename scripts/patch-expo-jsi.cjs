// Expo 57's generated Swift interface cleanup predates Swift 6.4's :: spelling.
// Strip only the same imported ObjC extensions already removed upstream.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const metadata = require('expo-modules-jsi/package.json');
const file = path.join(path.dirname(require.resolve('expo-modules-jsi/package.json')), 'apple/scripts/build-xcframework.sh');
const original = '/^extension __ObjC\\./,/^}/d';
const replacement = '/^extension __ObjC[.:]/,/^}/d';
const source = fs.readFileSync(file, 'utf8');
const pristine = source.replace(replacement, original);
if (metadata.version !== '57.1.2' || createHash('sha256').update(pristine).digest('hex') !== '8f3ed615b7024f8026847316d22989796c145a998b2dcda1216c8df68efbe55c') {
  throw new Error('Review ExpoModulesJSI Swift interface compatibility patch after dependency changes.');
}
if (source === pristine) fs.writeFileSync(file, source.replace(original, replacement));
console.log('Verified ExpoModulesJSI 57.1.2 Swift interface compatibility patch.');
