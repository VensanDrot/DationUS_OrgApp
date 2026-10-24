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
function fixture({ stripe = false, pack = false, compact = false } = {}) {
  let cursor = 0;
  const hooks = [],
    posts = [];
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
      useWorkspaceAction: () => ({
        clearError() {},
        org: { id: "org" },
        allowed: true,
        busy: false,
        uncertain: false,
      }),
    },
    "../hooks/useDurablePayment": {
      useDurablePayment: () => ({
        busy: false,
        ready: true,
        pending: null,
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
    return all(component.EnrollmentActions({ enrollment, compact }));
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
  return { enrollment, posts, field, change, start, submit, render };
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
