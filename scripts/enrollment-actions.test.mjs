import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, deps = {}) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
      },
    }).outputText,
    {
      exports,
      require: (k) => {
        if (k.endsWith("/SheetPresence")) return { SheetPresence: "SheetPresence", SheetPresenceContext: {} };
        assert.ok(k in deps, k);
        return deps[k];
      },
    },
  );
  return exports;
}
const money = load("src/lib/money.ts"),
  packs = load("src/lib/enrollmentMoney.ts");
const all = (n) =>
  !n || typeof n !== "object"
    ? []
    : Array.isArray(n)
      ? n.flatMap(all)
      : [n, ...all(n.props?.children)];
function fixture({ stripe = false, pack = false, compact = false, recoveryStatus } = {}) {
  let cursor = 0;
  const hooks = [],
    posts = [];
  const action = { clearError() {}, org: { id: "org" }, allowed: true, busy: false, uncertain: false };
  const enrollment = {
    id: "e",
    transactions: [
      {
        id: "p1",
        type: "PAYMENT",
        settlement_status: "SUCCEEDED",
        refundable_cents: 6000,
        amount_cents: 6000,
        currency: "USD",
        method: "CARD",
        channel: stripe ? "ONLINE_CHECKOUT" : "MANUAL",
        provider: stripe ? "STRIPE" : null,
      },
      {
        id: "p2",
        type: "PAYMENT",
        settlement_status: "SUCCEEDED",
        refundable_cents: 4000,
        amount_cents: 4000,
        currency: "USD",
        method: "CASH",
        channel: "MANUAL",
        provider: null,
      },
    ],
    course_refunds_due: pack ? [] : [{ session_id: "s", amount_cents: 10000 }],
    billing_mode: pack ? "VISIT_PACK" : "COURSE",
    price_cents: 10000,
    credits_granted: 10,
    credits_used: 0,
    refunded_visits: 0,
    balance_cents: 0,
    status: "ACTIVE",
    currency: "USD",
    starts_at: "2027-01-01T12:00:00Z",
  };
  const operation = { busy: false, pending: recoveryStatus ? {url:"original"} : null };
  const props = { disabled: false, onRetry: undefined };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    react: {
      useState(initial) {
        const n = cursor++;
        hooks[n] ??= {
          value: typeof initial === "function" ? initial() : initial,
        };
        return [
          hooks[n].value,
          (v) => {
            hooks[n].value = typeof v === "function" ? v(hooks[n].value) : v;
          },
        ];
      },
    },
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "../lib/enrollmentMoney": packs,
    "../lib/money": money,
    "../lib/i18n": { useT: () => (s) => s },
    "../hooks/useWorkspaceAction": {
      useWorkspaceAction: () => action,
    },
    "../hooks/useDurablePayment": {
      useDurablePayment: () => ({
        busy: operation.busy,
        ready: true,
        pending: operation.pending,
        retry: async () => ({ settlement_status: recoveryStatus }),
        error: "",
        submit: async (url, body) => {
          posts.push({ url, body });
          return { settlement_status: "SUCCEEDED" };
        },
      }),
    },
  };
  for (const [path, names] of Object.entries({
    "./ui": ["Card", "Button", "Label", "Muted"],
    "./Sheet": ["Sheet"],
    "./Field": ["Field"],
    "./DateField": ["DateField"],
    "./TimeField": ["TimeField"],
    "./WorkflowControls": ["OptionPicker", "CheckField"],
    "./ActionFeedback": ["ActionFeedback"],
  }))
    deps[path] = Object.fromEntries(names.map((n) => [n, n]));
  deps["react-native"] = {View: "View"};
  deps["../lib/preferences"] = {usePreferences: fn => fn({locale: "en-US"})};
  deps["../design/theme"] = {useTheme: () => ({colors: {}})};
  deps["../lib/enrollmentPresentation"] = load("src/lib/enrollmentPresentation.ts", {});
  const component = load("src/components/EnrollmentActions.tsx", deps);
  const render = () => {
    cursor = 0;
    return all(component.EnrollmentActions({ enrollment, compact, ...props }));
  };
  const field = (label) => {
    const result = render().find((n) => n.props?.label === label || (label === "Confirm" && ["Record refund", "Refund through Stripe"].includes(n.props?.label)));
    assert.ok(result, "Missing " + label);
    return result;
  };
  const change = (label, value) => {
    const n = field(label);
    (n.props.onChange ?? n.props.onChangeText)(value);
  };
  const start = () => {
    field("Manage refunds").props.onPress();
    change("Payment", "p1");
    change("Reason", "Cancelled session");
  };
  const submit = async () => {
    change("I confirm the details above.", true);
    assert.equal(field("Confirm").props.disabled, false);
    field("Confirm").props.onPress();
    await Promise.resolve();
    await Promise.resolve();
  };
  return { enrollment, posts, field, change, start, submit, render, action, operation, props };
}
test("cancelled session refund can be split across its original payments", async () => {
  const f = fixture();
  f.start();
  assert.equal(f.field("Confirm").props.disabled, true);
  f.change("Cancelled session", "s");
  assert.equal(f.field("Refund amount (USD)").props.value, "60.00");
  await f.submit();
  assert.equal(f.posts[0].body.amount_cents, 6000);
  assert.equal(f.posts[0].body.refund_session_id, "s");
  f.enrollment.transactions[0].refundable_cents = 0;
  f.enrollment.course_refunds_due[0].amount_cents = 4000;
  f.field("Manage refunds").props.onPress();
  f.change("Payment", "p2");
  f.change("Cancelled session", "s");
  f.change("Reason", "Remaining refund");
  assert.equal(f.field("Refund amount (USD)").props.value, "40.00");
  await f.submit();
  assert.equal(f.posts[1].body.amount_cents, 4000);
  assert.equal(f.posts[1].body.payment_id, "p2");
});
test("course refunds enforce both limits, require the session and reset confirmation after edits", () => {
  const f = fixture();
  f.enrollment.course_refunds_due[0].amount_cents = 5000;
  f.start();
  f.change("I confirm the details above.", true);
  assert.equal(f.field("Confirm").props.disabled, true);
  f.change("Cancelled session", "s");
  assert.equal(f.field("Refund amount (USD)").props.value, "50.00");
  f.change("I confirm the details above.", true);
  assert.equal(f.field("Confirm").props.disabled, false);
  f.change("Refund amount (USD)", "50.01");
  assert.equal(f.field("I confirm the details above.").props.value, false);
  f.change("I confirm the details above.", true);
  assert.equal(f.field("Confirm").props.disabled, true);
  f.change("Refund amount (USD)", "20");
  f.change("I confirm the details above.", true);
  assert.equal(f.field("Confirm").props.disabled, false);
  f.change("Cancelled session", "");
  f.change("I confirm the details above.", true);
  assert.equal(f.field("Confirm").props.disabled, true);
});
test("manual refund records the selected return method instead of the original card payment", async () => {
  const f = fixture();
  f.start();
  f.change("Cancelled session", "s");
  assert.equal(f.field("Refund method").props.value, "CARD");
  f.change("Refund method", "CASH");
  await f.submit();
  assert.equal(f.posts[0].body.method, "CASH");
});
test("Stripe refunds cannot be relabeled as cash and still reference the original payment", async () => {
  const f = fixture({ stripe: true });
  f.start();
  f.change("Cancelled session", "s");
  assert.equal(
    f.render().some((n) => n.props?.label === "Refund method"),
    false,
  );
  await f.submit();
  assert.equal(f.posts[0].body.method, "CARD");
  assert.equal(f.posts[0].body.payment_id, "p1");
});
test("visit pack refunds retain their exact visit allocation", async () => {
  const f = fixture({ pack: true });
  f.start();
  f.change("Visits to refund", "2");
  assert.equal(
    f.render().some((n) => n.props?.label === "Refund amount (USD)"),
    false,
  );
  await f.submit();
  assert.equal(f.posts[0].body.amount_cents, 2000);
  assert.equal(f.posts[0].body.refund_visits, 2);
});

test("courses and visit packs expose Pause/Resume only in valid states", () => {
  for (const pack of [false,true]) {
    const f=fixture({pack});
    const has=label=>f.render().some(n=>n.props?.label===label);
    assert.equal(has("Pause"),true);
    f.enrollment.status="PENDING"; assert.equal(has("Pause"),false);
    f.enrollment.status="PAUSED"; assert.equal(has("Resume"),true);
    f.enrollment.online_collection_active=true; assert.equal(has("Resume"),false);
    f.enrollment.online_collection_active=false; f.enrollment.stripe_subscription_id="sub_test"; assert.equal(has("Resume"),false);
  }
});
test("inline refund opens the selected transaction but still requires session and confirmation", async () => {
  const f=fixture({compact:true});
  const refunds=f.render().filter(n=>n.props?.label==="Refund");
  assert.equal(refunds.length,2); refunds[1].props.onPress();
  assert.equal(f.field("Payment").props.value,"p2");
  assert.equal(f.field("Refund amount (USD)").props.value,"40.00");
  assert.equal(f.field("Confirm").props.disabled,true);
  f.change("Cancelled session","s"); f.change("Reason","Cancelled session");
  await f.submit();
  assert.equal(f.posts.length,1); assert.equal(f.posts[0].body.payment_id,"p2");
});

test("starting another enrollment action clears the previous success feedback", async () => {
  const f = fixture();
  f.start();
  f.change("Cancelled session", "s");
  await f.submit();
  assert.ok(f.render().some(n => typeof n.props?.children === "string" && n.props.children.startsWith("Payment updated")));
  f.field("Manage refunds").props.onPress();
  assert.equal(f.render().some(n => typeof n.props?.children === "string" && n.props.children.startsWith("Payment updated")), false);
});


for (const settlementStatus of ["SUCCEEDED", "PENDING", "FAILED"]) {
  test(`recovered enrollment refund reports ${settlementStatus} in the result notice`, async () => {
    const f = fixture({ recoveryStatus: settlementStatus });
    f.field("Retry the same payment").props.onPress();
    await Promise.resolve(); await Promise.resolve();
    assert.ok(f.render().some(node => node.type === "Label" && node.props.children === `Payment updated · ${settlementStatus}`));
  });
}


for (const status of ["ACTIVE", "PAST_DUE", "PAUSED", "PENDING", "CANCELLED", "COMPLETED"]) {
  test(`renewal eligibility matches backend for ${status}`, () => {
    const f = fixture();
    Object.assign(f.enrollment, { billing_mode: "MEMBERSHIP", status, cycle_ends_at: "2020-01-01T00:00:00Z", cancel_at_cycle_end: false });
    assert.equal(f.render().some(node => node.props?.label === "Renew cycle"), ["ACTIVE", "PAST_DUE"].includes(status));
  });
}

for (const pack of [true, false]) {
  test(`${pack ? "visit pack requires full balance" : "course permits partial payment"} before submission`, () => {
    const f = fixture({ pack }); f.enrollment.balance_cents = 10000;
    f.field("Record payment").props.onPress();
    assert.equal(f.render().some(node => node.type === "Muted" && node.props.children === "Visit packs require one full upfront payment."), pack);
    f.change("Amount (USD)", "50"); f.change("I confirm the details above.", true);
    const submit = () => f.render().filter(node => node.props?.label === "Record payment").at(-1);
    assert.equal(submit().props.disabled, pack);
    if (pack) { submit().props.onPress(); assert.equal(f.posts.length, 0); }
    f.change("Amount (USD)", "100"); f.change("I confirm the details above.", true);
    assert.equal(submit().props.disabled, false);
    f.change("Amount (USD)", "101"); f.change("I confirm the details above.", true);
    assert.equal(submit().props.disabled, true);
  });
}

test("uncertain status action can close after refresh guidance but cannot submit again or close while busy", () => {
  const f = fixture(); f.field("Pause").props.onPress();
  f.change("Reason", "Requested pause"); f.change("I confirm the details above.", true);
  f.action.uncertain = true;
  assert.equal(f.field("Confirm pause").props.disabled, true);
  f.action.busy = true;
  assert.equal(f.field("Keep enrollment").props.disabled, true);
  f.field("Keep enrollment").props.onPress();
  assert.ok(f.render().some(node => node.type === "Sheet"));
  f.action.busy = false;
  assert.equal(f.field("Keep enrollment").props.disabled, false);
  f.field("Keep enrollment").props.onPress();
  assert.equal(f.render().some(node => node.type === "Sheet"), false);
  assert.equal(f.action.uncertain, true);
});

test("active durable request retains locked refund sheet, while uncertain recovery retains the existing summary flow", () => {
 const f=fixture();f.start();f.operation.pending={url:"original"};f.operation.busy=true;
 let tree=f.render();assert.equal(tree.find(n=>n.type==="Sheet").props.busy,true);assert.equal(f.field("Reason").props.editable,false);assert.equal(f.field("Cancel").props.disabled,true);
 f.operation.busy=false;assert.equal(f.render().some(n=>n.type==="Sheet"),false);assert.ok(f.field("Retry the same payment"));
});
test("in-sheet enrollment Retry preserves refund draft and targets parent recovery", () => {
 const f=fixture();f.start();let retries=0;f.props.disabled=true;f.props.onRetry=()=>retries++;
 const sheet=f.render().find(n=>n.type==="Sheet");const retry=all(sheet).find(n=>n.type==="Button"&&n.props.label==="Retry");assert.ok(retry);retry.props.onPress();assert.equal(retries,1);assert.equal(f.field("Reason").props.value,"Cancelled session");assert.equal(f.field("Reason").props.editable,false);f.props.disabled=false;assert.equal(f.field("Reason").props.editable,true);
});
