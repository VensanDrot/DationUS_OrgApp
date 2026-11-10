import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = ts.createSourceFile('BookingManagement.tsx', fs.readFileSync('src/components/bookings/BookingManagement.tsx', 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
for (const [action, query] of [['CANCEL', 'cancellation'], ['NO_SHOW', 'noShow']]) {
  test(`${action} hides cached fee preview after a failed refresh and restores it after recovery`, () => {
    let condition;
    const visit = node => {
      if (ts.isConditionalExpression(node) && node.condition.getText(source).includes(`${query}.data`) && node.whenTrue.getText(source).includes('row("Policy')) condition = node.condition.getText(source);
      ts.forEachChild(node, visit);
    };
    visit(source); assert.ok(condition);
    const show = (data, error) => vm.runInNewContext(`!!(${condition})`, {action, [query]: {data}, previewError: error});
    assert.equal(show(undefined, null), false);
    assert.equal(show({fee_cents: 1000}, null), true);
    assert.equal(show({fee_cents: 1000}, Error('offline')), false);
    assert.equal(show({fee_cents: 1500}, null), true);
  });
}

test('no-show preview retains policy context while waiver changes only the outcome', () => {
  let preview, sources;
  const visit = node => {
    if (ts.isConditionalExpression(node) && node.condition.getText(source).includes('action === "NO_SHOW"') && node.whenTrue.getText(source).includes('row("Policy fee"')) preview = node.whenTrue.getText(source);
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === 'noShowSourceLabels') sources = node.initializer.getText(source);
    ts.forEachChild(node, visit);
  };
  visit(source); assert.ok(preview); assert.ok(sources);
  const jsx = (type, props) => ({type, props});
  const render = (waive, retained = 1000, fee = 1500, additional = 500, credit = 1000) => {
    const exports = {};
    const code = ts.transpileModule(`exports.tree = (${preview});`, {compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}}).outputText;
    vm.runInNewContext(code, {
      exports, require: () => ({jsx, jsxs: jsx, Fragment: 'Fragment'}),
      Card: 'Card', Muted: 'Muted', ToggleField: 'ToggleField', busy: false, controlsLocked: false, waive, setWaive() {},
      t: value => value, noShowSourceLabels: vm.runInNewContext(`(${sources})`),
      row: (label, value) => ({label, value}),
      noShow: {data: {fee_cents: fee, fee_source: 'BRANCH_SERVICE', deposit_paid_cents: 2000,
        deposit_retained_cents: retained, deposit_refund_due_cents: 1000, deposit_credit_cents: credit,
        additional_fee_cents: additional, total_no_show_cost_cents: 1500, enrollment_covered: false}},
    });
    const flatten = value => Array.isArray(value) ? value.flatMap(flatten) : value && typeof value === 'object' ? [value, ...flatten(value.props?.children)] : [value];
    return flatten(exports.tree);
  };
  for (const waived of [false, true]) {
    const nodes = render(waived);
    assert.equal(nodes.find(n => n?.label === 'Policy fee').value, 1500);
    assert.equal(nodes.find(n => n?.label === 'Deposit paid').value, 2000);
    assert.equal(nodes.find(n => n?.label === 'Credit toward fee').value, waived ? 0 : -1000);
    assert.equal(nodes.find(n => n?.label === 'Total no-show cost').value, waived ? 0 : 1500);
    assert.equal(nodes.find(n => n?.label === 'Additional fee to collect').value, waived ? 0 : 500);
    assert.equal(nodes.find(n => n?.label === 'Deposit refund due').value, waived ? 2000 : 1000);
    assert.ok(nodes.includes('Service override at this branch'));
  }
  assert.ok(render(false, 1000, 1000, 0).includes('The retained deposit fully covers the fee; no additional charge is queued.'));
  assert.ok(render(false, 0, 0, 0).includes('No additional fee is due.'));
  assert.equal(Object.is(render(false, 0, 0, 0, 0).find(n => n?.label === 'Credit toward fee').value, -0), false);
});

test('cancellation credit is deducted from the fee and zero has no negative sign', () => {
  let preview;
  const visit = node => {
    if (ts.isConditionalExpression(node) && node.condition.getText(source).includes('action === "CANCEL"') && node.whenTrue.getText(source).includes('row("Policy cancellation fee"')) preview = node.whenTrue.getText(source);
    ts.forEachChild(node, visit);
  };
  visit(source); assert.ok(preview);
  for (const credit of [0, 1500]) {
    const result = {}, jsx = (type, props) => ({type, props});
    vm.runInNewContext(ts.transpileModule(`exports.tree = (${preview});`, {compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}}).outputText, {
      exports: result, require: () => ({jsx, jsxs: jsx, Fragment: 'Fragment'}), Card: 'Card', Muted: 'Muted',
      t: value => value, row: (label, value) => ({label, value}),
      cancellation: {data: {policy_fee_cents: 2000, deposit_paid_cents: 1500, deposit_retained_cents: 1500,
        deposit_refund_due_cents: 0, deposit_credit_cents: credit, final_fee_cents: 2000 - credit,
        total_cancellation_cost_cents: 2000, enrollment_covered: false, tier: null}},
    });
    const flatten = value => Array.isArray(value) ? value.flatMap(flatten) : value && typeof value === 'object' ? [value, ...flatten(value.props?.children)] : [];
    const nodes = flatten(result.tree);
    assert.equal(nodes.find(n => n.label === 'Credit toward fee').value, credit ? -1500 : 0);
    assert.equal(nodes.find(n => n.label === 'Additional fee to collect').value, 2000 - credit);
    assert.equal(nodes.find(n => n.label === 'Total cancellation cost').value, 2000);
  }
});

test('enrollment preview explains the original-cycle credit and separate refund obligation', () => {
  const helper = source.statements.find(n => ts.isFunctionDeclaration(n) && n.name?.text === 'enrollmentCreditLabel');
  assert.ok(helper);
  const result = {};
  vm.runInNewContext(ts.transpileModule(`${helper.getText(source)}; exports.label = enrollmentCreditLabel;`, {compilerOptions: {target: ts.ScriptTarget.ES2022}}).outputText, {exports: result});
  const expected = {
    NONE: 'No cash fee. No visit credit will be deducted.',
    RETAINED: 'No cash fee. The visit credit will remain used.',
    RETURNED: 'No cash fee. The visit credit will be returned to its original enrollment cycle.',
    REFUND_DUE: 'The course bill will be adjusted. Any refundable payment share must be refunded separately; this visit cannot be reused.',
  };
  for (const [effect, text] of Object.entries(expected)) {
    assert.equal(result.label(effect), text);
    for (const language of ['en', 'es', 'ru']) {
      const catalog = JSON.parse(fs.readFileSync(`src/locales/${language}.json`, 'utf8'));
      assert.ok(catalog[text], `${language}: ${text}`);
    }
  }
});

function actionFragment(action, context = {}) {
  let fragment;
  const visit = node => {
    if (ts.isConditionalExpression(node) && node.condition.getText(source) === `action === "${action}"`) {
      if (action !== 'RESCHEDULE' || node.whenTrue.getText(source).includes('<DateField')) fragment = node.whenTrue.getText(source);
    }
    ts.forEachChild(node, visit);
  };
  visit(source); assert.ok(fragment);
  const result = {}, jsx = (type, props) => ({type, props});
  vm.runInNewContext(ts.transpileModule(`exports.tree = (${fragment});`, {compilerOptions: {jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS}}).outputText, {
    exports: result, require: () => ({jsx, jsxs: jsx, Fragment: 'Fragment'}),
    DateField:'DateField', OptionPicker:'OptionPicker', WeekAvailability:'WeekAvailability',
    View:'View', Card:'Card', Label:'Label', Muted:'Muted', ToggleField:'ToggleField',
    t: s=>s, money: n=>`money:${n}`, locale:'en', org:{id:'org'}, user:{id:'user'},
    booking:{id:'booking',branch_id:'branch',service_id:'service',starts_at:'2026-11-09T12:00:00Z',branch_timezone_snapshot:'UTC'},
    date:'2026-11-09',worker:'worker',slot:'2026-11-09T12:00:00Z',controlsLocked:false,
    selected:{worker:{name:'Worker'},duration_minutes:30,price_cents:5000},
    availability:{data:{slots:[{worker:{id:'worker',name:'Worker'},starts_at:'2026-11-09T12:00:00Z'}],workers:[{id:'worker',name:'Worker'}]},isFetching:false,error:null},
    setDate(){},setSlot(){},setWorker(){},setConflict(){},setMessage(){},applyFee:false,setApplyFee(){},permits:()=>true,
    ...context,
  });
  const flatten = v => Array.isArray(v) ? v.flatMap(flatten) : v?.props ? [v,...flatten(v.props.children)] : [v];
  return flatten(result.tree);
}
test('reschedule hides cached selection totals during availability failure or refresh',()=>{
 const available={data:{slots:[],workers:[]},error:null,isFetching:false};
 assert.ok(actionFragment('RESCHEDULE',{availability:available}).includes('money:5000'));
 for(const state of [{...available,error:Error('offline')},{...available,isFetching:true}]) {
  const nodes=actionFragment('RESCHEDULE',{availability:state});
  assert.equal(nodes.includes('money:5000'),false);
  assert.equal(nodes.find(n=>n?.type==='OptionPicker'&&n.props.label==='Worker').props.disabled,true);
  assert.equal(nodes.find(n=>n?.type==='OptionPicker'&&n.props.label==='Choose an available time').props.disabled,true);
 }
});
test('changing reschedule date or worker clears the previous conflict message and selected time',()=>{
 for(const label of ['Date','Worker']) {
  const values={date:'old',worker:'old',slot:'old',conflict:true,message:'old conflict'};
  const setters=Object.fromEntries(Object.keys(values).map(k=>['set'+k[0].toUpperCase()+k.slice(1),v=>values[k]=v]));
  const control=actionFragment('RESCHEDULE',setters).find(n=>n?.props?.label===label);
  control.props.onChange('next');
  assert.equal(values[label.toLowerCase()],'next');assert.equal(values.slot,'');assert.equal(values.conflict,false);assert.equal(values.message,'');
 }
});
test('uncertain or changed booking disables reschedule controls and arrived credit is permission-gated',()=>{
 const nodes=actionFragment('RESCHEDULE',{controlsLocked:true});
 for(const kind of ['DateField','OptionPicker','WeekAvailability']) for(const node of nodes.filter(n=>n?.type===kind)) assert.equal(node.props.disabled,true);
 const restricted=actionFragment('ARRIVED',{permits:()=>false});
 assert.equal(restricted.some(n=>n?.type==='ToggleField'||n?.type==='Muted'),false);
 const allowed=actionFragment('ARRIVED',{controlsLocked:true});assert.equal(allowed.find(n=>n?.type==='ToggleField').props.disabled,true);
});

test('paid no-show credit alone marks the action draft dirty and unsafe states lock it',()=>{
 let dirty, lock;
 const visit=node=>{
  if(ts.isVariableDeclaration(node)&&node.name.getText(source)==='dirty')dirty=node.initializer.getText(source);
  if(ts.isVariableDeclaration(node)&&node.name.getText(source)==='controlsLocked')lock=node.initializer.getText(source);
  ts.forEachChild(node,visit);
 };
 visit(source);assert.ok(dirty);assert.ok(lock);
 const draft={reason:'',overrideReason:'',slot:'',waive:false,applyFee:false,initiator:'BUSINESS_DECISION',date:'2026-11-09',initialDate:'2026-11-09',worker:'worker',booking:{worker_id:'worker'}};
 assert.equal(vm.runInNewContext(dirty,draft),false);
 assert.equal(vm.runInNewContext(dirty,{...draft,applyFee:true}),true);
 const state={busy:false,allowed:true,changed:false,refreshing:false,loadError:false,uncertain:false};
 assert.equal(vm.runInNewContext(lock,state),false);
 for(const [key,value]of Object.entries({busy:true,allowed:false,changed:true,refreshing:true,loadError:true,uncertain:true})) assert.equal(vm.runInNewContext(lock,{...state,[key]:value}),true,key);
});
