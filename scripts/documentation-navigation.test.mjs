import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const jsx = (type, props, key) => ({ type, props, key });
const nodes = x => Array.isArray(x) ? x.flatMap(nodes) : x?.props ? [x, ...nodes(x.props.children)] : [];
function fixture(initialSection) {
  let index = 0, section = initialSection, failLink = true, dismissals = 0;
  const state = [], effects = [], exports = {};
  const react = {
    useState: initial => {
      const slot = index++;
      if (!(slot in state)) state[slot] = typeof initial === 'function' ? initial() : initial;
      return [state[slot], value => { state[slot] = typeof value === 'function' ? value(state[slot]) : value; }];
    },
    useRef: initial => react.useState(() => ({ current: initial }))[0],
    useCallback: fn => fn,
    useEffect: (fn, deps) => {
      const slot = index++;
      // requestTopic is stable in React; the fixture ignores its function identity.
      if (!state[slot] || deps.some((dep, i) => typeof dep !== 'function' && dep !== state[slot][i])) effects.push(fn);
      state[slot] = deps;
    },
  };
  const content = ['first', 'second'].map(id => ({ id, title: id, summary: '', keywords: '', icon: 'BookOpen', paragraphs: [{kind:'link',text:'External guide',href:'https://example.test/guide'}] }));
  const deps = {
    react,
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'expo-router': { useLocalSearchParams: () => ({ section }) },
    'react-native': { Keyboard: {dismiss:()=>{dismissals++;}}, Linking: {openURL: () => failLink ? Promise.reject(new Error('Unavailable')) : Promise.resolve()}, View: 'View', Pressable: 'Pressable', ScrollView: 'ScrollView', useWindowDimensions: () => ({ width: 1100, height: 800 }), Animated: { View: 'Animated.View', Value: class { interpolate() {} setValue() {} } } },
    '../design/helpContent.json': content,
    '../lib/i18n': { useT: () => x => x },
    '../design/theme': { useTheme: () => ({ colors: {} }), fonts: {} },
  };
  vm.runInNewContext(ts.transpileModule(readFileSync('src/app/docs.tsx', 'utf8') + '\nexports.Documentation = Documentation;', { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, { exports, requestAnimationFrame: fn => { fn(); return 1; }, cancelAnimationFrame() {}, require: key => deps[key] ?? new Proxy({}, { get: (_, key) => key }) });
  const render = () => { index = 0; const tree = nodes(exports.Documentation()); effects.splice(0).forEach(fn => fn()); return tree; };
  const layout = (id, y) => render().find(node => node.props.onLayout && (id ? node.key === id : node.key == null)).props.onLayout({ nativeEvent: { layout: { y } } });
  const search = value => render().find(node => node.type === 'SearchBar').props.onChange(value);
  const target = () => render().find(node => node.type === 'Screen').props.scrollTarget;
  const active = () => render().find(node => node.type === 'Pressable' && node.props.accessibilityState?.selected)?.key;
  render();
  return { render, layout, search, target, active, dismissals:()=>dismissals,allowLinks:()=>{failLink=false;}, section: value => { section = value; render(); } };
}

test('mounted documentation follows a new section parameter and reveals a search-hidden target', () => {
  const f = fixture('first');
  f.layout(null, 100); f.layout('first', 0);
  assert.equal(f.target().y, 100);
  f.search('first');
  f.section('second');
  assert.equal(f.render().find(node => node.type === 'SearchBar').props.value, '');
  assert.equal(f.active(), 'second');
  assert.equal(f.dismissals(),2);
  f.layout('second', 300);
  assert.equal(f.target().y, 400);
  assert.equal(f.target().key, 2);
});

test('topic click clears search and requests new layout even when the target position is unchanged', () => {
  const f = fixture();
  f.layout(null, 100); f.layout('first', 0);
  f.search('first');
  const before = f.render().find(node => node.type === 'View' && typeof node.key === 'number').key;
  f.render().find(node => node.type === 'Pressable' && node.key === 'first').props.onPress();
  const after = f.render().find(node => node.type === 'View' && typeof node.key === 'number').key;
  assert.notEqual(after, before);
  assert.equal(f.target(), undefined);
  f.layout('first', 0);
  assert.equal(f.target().y, 100);
});

test('initial deep link waits for parent offset and ignores invalid later sections', () => {
  const f = fixture('second');
  f.layout('second', 300);
  assert.equal(f.target(), undefined);
  f.layout(null, 100);
  assert.equal(f.target().y, 400);
  f.search('first');
  f.section('missing');
  assert.equal(f.render().find(node => node.type === 'SearchBar').props.value, 'first');
  assert.equal(f.active(), 'second');
  assert.equal(f.target().key, 1);
});


test('failed external guide displays its error next to the link and a retry clears it', async () => {
 const f=fixture();
 f.render().find(n=>n.props.accessibilityRole==='link').props.onPress();
 await Promise.resolve();
 const container=f.render().find(n=>Array.isArray(n.props.children)&&n.props.children.some(child=>child?.props?.accessibilityRole==='link')&&n.props.children.some(child=>child?.props?.accessibilityRole==='alert'));
 assert.ok(container,'link and error must share a container');
 assert.equal(container.props.children.find(n=>n?.props?.accessibilityRole==='alert').props.children,'Unable to open this link.');
 f.allowLinks();f.render().find(n=>n.props.accessibilityRole==='link').props.onPress();await Promise.resolve();
 assert.equal(f.render().some(n=>n.props.accessibilityRole==='alert'),false);
});
