import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const source = ts.transpileModule(
  readFileSync(
    new URL("../src/hooks/useDurablePayment.ts", import.meta.url),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS } },
).outputText;
const flush = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
function fixture({
  saved = null,
  readFails = false,
  storeFails = false,
  resource = "booking.b.financial",
  keyField = "idempotency_key",
} = {}) {
  let cursor = 0,
    hooks = [],
    effects = [],
    stored = saved,
    posts = [],
    outcome = { data: { outcome: "CHARGED" } },
    user = { id: "user" },
    organization = { id: "org" },
    mode = "management",
    permitted = true,
    storageWait = null,
    sequence = 0;
  const useSession = (fn) => fn({ user });
  useSession.getState = () => ({ user });
  const useOrganization = (fn) => fn({ organization, mode });
  useOrganization.getState = () => ({ organization, mode });
  const react = {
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
    useRef(initial) {
      const n = cursor++;
      hooks[n] ??= { current: initial };
      return hooks[n];
    },
    useEffect(effect, deps) {
      const n = cursor++,
        old = hooks[n];
      if (!old || deps.some((d, i) => d !== old.deps[i])) {
        hooks[n] = { deps };
        effects.push(() => {
          old?.cleanup?.();
          hooks[n].cleanup = effect();
        });
      }
    },
  };
  const deps = {
    react,
    "expo-crypto": { randomUUID: () => `operation-${++sequence}` },
    "expo-secure-store": {
      WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
      getItemAsync: async () => {
        if (readFails) throw Error("unavailable");
        return stored;
      },
      setItemAsync: async (k, v) => {
        if (storeFails) throw Error("full");
        stored = v;
        if (storageWait) await storageWait;
      },
      deleteItemAsync: async () => {
        stored = null;
      },
    },
    "../lib/session": {
      useSession,
      errorText: (e, f) => e.response?.data?.code ?? f,
      api: {
        post: async (url, body) => {
          posts.push({ url, body });
          if (outcome instanceof Error) throw outcome;
          return outcome;
        },
      },
    },
    "../lib/organizations": { useOrganization, permits: () => permitted },
    "@tanstack/react-query": {
      useQueryClient: () => ({ invalidateQueries: async () => {} }),
    },
    "./useUnsavedChanges": { useUnsavedChanges() {} },
  };
  const exports = {};
  vm.runInNewContext(source, {
    exports,
    require: (k) => {
      assert.ok(k in deps, k);
      return deps[k];
    },
  });
  const render = () => {
    cursor = 0;
    const result = exports.useDurablePayment(resource, keyField);
    const current = effects;
    effects = [];
    current.forEach((f) => f());
    return result;
  };
  return {
    render,
    posts,
    get stored() {
      return stored;
    },
    setOutcome(v) {
      outcome = v;
    },
    setReadFailure(v) {
      readFails = v;
    },
    switchOrg() {
      organization = { id: "other" };
    },
    revoke() {
      permitted = false;
    },
    delayStorage(p) {
      storageWait = p;
    },
  };
}
const rejection = (status, code) =>
  Object.assign(new Error(code), { response: { status, data: { code } } });
const url = "/orgs/org/bookings/b/charge-saved-card";
test("lost response preserves the exact operation through remount and retry", async () => {
  const f = fixture();
  f.render();
  await flush();
  f.setOutcome(new Error("network"));
  await f.render().submit(url, { card_id: "card", expected_total_cents: 1200 });
  assert.ok(f.stored);
  const g = fixture({ saved: f.stored });
  g.render();
  await flush();
  await g.render().retry();
  assert.equal(JSON.stringify(g.posts[0]), JSON.stringify(f.posts[0]));
  assert.equal(g.stored, null);
});
test("double tap makes one post and a changed form cannot replace an unresolved request", async () => {
  const f = fixture();
  f.render();
  await flush();
  f.setOutcome(new Error("network"));
  const h = f.render();
  await Promise.all([
    h.submit(url, { card_id: "first" }),
    h.submit(url, { card_id: "second" }),
  ]);
  assert.equal(f.posts.length, 1);
  await f
    .render()
    .submit("/orgs/org/bookings/b/payments/p/refund", { amount_cents: 1 });
  assert.equal(f.posts.length, 2);
  assert.deepEqual(f.posts[1], f.posts[0]);
});
test("failed durable storage prevents any payment request", async () => {
  const f = fixture({ storeFails: true });
  f.render();
  await flush();
  await f.render().submit(url, {});
  assert.equal(f.posts.length, 0);
});
test("workspace change or revoked permission before send blocks a stale payment", async () => {
  for (const change of ["switchOrg", "revoke"]) {
    const f = fixture();
    f.render();
    await flush();
    let release;
    f.delayStorage(new Promise((r) => (release = r)));
    const submitting = f.render().submit(url, {});
    await flush();
    f[change]();
    release();
    await submitting;
    assert.equal(f.posts.length, 0);
  }
});
test("restore failures are retryable without removing the saved request", async () => {
  const saved = JSON.stringify({ url, body: { idempotency_key: "original" } }),
    f = fixture({ saved, readFails: true });
  f.render();
  await flush();
  assert.equal(f.render().ready, false);
  f.setReadFailure(false);
  f.render().restore();
  f.render();
  await flush();
  assert.equal(f.render().pending.body.idempotency_key, "original");
  assert.equal(f.stored, saved);
});
test("confirmed decline releases the operation; pending or uncertain charges keep their key", async () => {
  for (const [status, code, kept] of [
    [402, "CARD_DECLINED", false],
    [409, "CHARGE_TOTAL_CHANGED", false],
    [409, "SAVED_CARD_CHARGE_PENDING", true],
    [500, "SERVER_ERROR", true],
  ]) {
    const f = fixture();
    f.render();
    await flush();
    f.setOutcome(rejection(status, code));
    await f.render().submit(url, {});
    assert.equal(!!f.stored, kept, code);
  }
});
test("a recovered ambiguous operation is not discarded for a later validation error", async () => {
  const saved = JSON.stringify({ url, body: { idempotency_key: "original" } }),
    f = fixture({ saved });
  f.render();
  await flush();
  f.setOutcome(rejection(422, "BAD_REQUEST"));
  await f.render().retry();
  assert.equal(f.stored, saved);
});
test("recovery data from another organization never becomes actionable", async () => {
  const f = fixture({
    saved: JSON.stringify({
      url: "/orgs/other/bookings/b/charge-saved-card",
      body: { idempotency_key: "original" },
    }),
  });
  f.render();
  await flush();
  assert.equal(f.render().ready, false);
  await f.render().submit(url, {});
  assert.equal(f.posts.length, 0);
});

test("enrollment rejection releases a fresh request so a corrected refund uses a new key", async () => {
  const f = fixture({ resource: "enrollment.e", keyField: "operation_key" });
  f.render();
  await flush();
  f.setOutcome(rejection(409, "COURSE_REFUND_SESSION_REQUIRED"));
  const endpoint = "/orgs/org/class-enrollments/e/refunds";
  await f.render().submit(endpoint, { payment_id: "p", amount_cents: 100 });
  assert.equal(f.stored, null);
  assert.equal(f.render().pending, null);
  f.setOutcome({ data: { id: "refund", settlement_status: "SUCCEEDED" } });
  await f.render().submit(endpoint, {
    payment_id: "p",
    amount_cents: 100,
    refund_session_id: "session",
  });
  assert.equal(f.posts[1].body.refund_session_id, "session");
  assert.notEqual(f.posts[1].body.operation_key, f.posts[0].body.operation_key);
});
test("previously frozen enrollment requests recover from post-replay business rejections", async () => {
  for (const code of [
    "COURSE_REFUND_SESSION_REQUIRED",
    "ENROLLMENT_REFUND_ACTIVE_RESERVATIONS",
    "REFUND_IN_PROGRESS",
    "PACK_PAYMENT_DUE",
    "ENROLLMENT_ONLINE_COLLECTION_ACTIVE",
    "COURSE_RESERVATIONS_REQUIRED",
    "COURSE_ADJUSTMENT_REVIEW_REQUIRED",
  ]) {
    const saved = JSON.stringify({
      url: "/orgs/org/class-enrollments/e/refunds",
      body: { operation_key: "original" },
    });
    const f = fixture({
      saved,
      resource: "enrollment.e",
      keyField: "operation_key",
    });
    f.render();
    await flush();
    f.setOutcome(rejection(409, code));
    await f.render().retry();
    assert.equal(f.posts[0].body.operation_key, "original");
    assert.equal(f.stored, null, code);
  }
});
test("unknown enrollment failures and lost responses preserve the exact request across retry", async () => {
  for (const error of [
    new Error("lost response"),
    rejection(409, "IDEMPOTENCY_CONFLICT"),
    rejection(500, "SERVER_ERROR"),
    rejection(202, "PENDING"),
  ]) {
    const saved = JSON.stringify({
      url: "/orgs/org/class-enrollments/e/refunds",
      body: { operation_key: "original", amount_cents: 1200 },
    });
    const f = fixture({
      saved,
      resource: "enrollment.e",
      keyField: "operation_key",
    });
    f.render();
    await flush();
    f.setOutcome(error);
    await f.render().retry();
    assert.equal(f.stored, saved);
    assert.equal(f.posts[0].body.operation_key, "original");
  }
});

test("recovered saved-card refusals after replay release the request for a corrected charge", async () => {
  for (const code of [
    "NOTHING_OWED",
    "CHARGE_TOTAL_CHANGED",
    "CARD_NOT_AVAILABLE",
    "NO_CARD_ON_FILE",
    "ACTIVE_PAYMENT_REQUEST",
  ]) {
    const saved = JSON.stringify({
      url,
      body: {
        idempotency_key: "original",
        card_id: "old",
        expected_total_cents: 1200,
      },
    });
    const f = fixture({ saved });
    f.render();
    await flush();
    f.setOutcome(rejection(409, code));
    await f.render().retry();
    assert.equal(JSON.stringify(f.posts[0]), saved);
    assert.equal(f.stored, null, code);
    assert.equal(f.render().pending, null, code);
    f.setOutcome({ data: { outcome: "CHARGED" } });
    await f
      .render()
      .submit(url, { card_id: "new", expected_total_cents: 1500 });
    assert.notEqual(f.posts[1].body.idempotency_key, "original");
    assert.equal(f.posts[1].body.card_id, "new");
  }
});

test("recovered charges retain their key when access, identity or outcome is uncertain", async () => {
  for (const [status, code] of [
    [403, "FORBIDDEN"],
    [404, "BOOKING_NOT_FOUND"],
    [409, "GUEST_IDENTITY_UNVERIFIED"],
    [409, "SAVED_CARD_CHARGE_PENDING"],
    [409, "IDEMPOTENCY_KEY_REUSED"],
    [500, "SERVER_ERROR"],
  ]) {
    const saved = JSON.stringify({
      url,
      body: { idempotency_key: "original", expected_total_cents: 1200 },
    });
    const f = fixture({ saved });
    f.render();
    await flush();
    f.setOutcome(rejection(status, code));
    await f.render().retry();
    assert.equal(f.stored, saved, code);
    assert.equal(JSON.stringify(f.posts[0]), saved, code);
  }
});

test("saved-card rejection codes cannot discard a recovered refund", async () => {
  const saved = JSON.stringify({
    url: "/orgs/org/bookings/b/payments/p/refund",
    body: { idempotency_key: "original", amount_cents: 100 },
  });
  const f = fixture({ saved });
  f.render();
  await flush();
  f.setOutcome(rejection(409, "NOTHING_OWED"));
  await f.render().retry();
  assert.equal(f.stored, saved);
});


const enrollmentValidationCodes = {
  payments: ["PACK_FULL_PAYMENT_REQUIRED", "ENROLLMENT_OVERPAYMENT"],
  refunds: ["ENROLLMENT_OVER_REFUND", "PACK_REFUND_AMOUNT_MISMATCH", "INVALID_COURSE_SESSION_REFUND", "INVALID_VISIT_REFUND"],
};
for (const [endpoint, codes] of Object.entries(enrollmentValidationCodes)) {
  for (const code of codes) {
    test(`recovered enrollment ${endpoint} clears definitive ${code} and permits correction`, async () => {
      const target = `/orgs/org/class-enrollments/e/${endpoint}`;
      const f = fixture({ resource: "enrollment.e", keyField: "operation_key" });
      f.render(); await flush();
      f.setOutcome(new Error("lost response"));
      await f.render().submit(target, { amount_cents: 1 });
      const saved = f.stored.replace("operation-1", "original-key");
      const restored = fixture({ saved, resource: "enrollment.e", keyField: "operation_key" });
      restored.render(); await flush();
      restored.setOutcome(rejection(422, code)); await restored.render().retry();
      assert.equal(JSON.stringify(restored.posts[0]), saved);
      assert.equal(restored.stored, null); assert.equal(restored.render().pending, null);
      restored.setOutcome({ data: { settlement_status: "SUCCEEDED" } });
      await restored.render().submit(target, { amount_cents: 100 });
      assert.equal(restored.posts[1].body.amount_cents, 100);
      assert.notEqual(restored.posts[1].body.operation_key, restored.posts[0].body.operation_key);
      assert.equal(restored.render().pending, null);
    });
  }
}

test("enrollment validation recovery is restricted to the exact endpoint, status and key contract", async () => {
  for (const [target, keyField, status, code] of [
    ["/orgs/org/class-enrollments/e/payments", "operation_key", 422, "UNKNOWN_VALIDATION"],
    ["/orgs/org/class-enrollments/e/payments", "operation_key", 422, "ENROLLMENT_OVER_REFUND"],
    ["/orgs/org/class-enrollments/e/refunds", "operation_key", 422, "ENROLLMENT_OVERPAYMENT"],
    ["/orgs/org/class-enrollments/e/refunds", "operation_key", 500, "ENROLLMENT_OVER_REFUND"],
    ["/orgs/org/bookings/b/refunds", "operation_key", 422, "ENROLLMENT_OVER_REFUND"],
    ["/orgs/org/class-enrollments/e/refunds", "idempotency_key", 422, "ENROLLMENT_OVER_REFUND"],
  ]) {
    const saved = JSON.stringify({ url: target, body: { [keyField]: "original", amount_cents: 1 } });
    const f = fixture({ saved, resource: "enrollment.e", keyField });
    f.render(); await flush(); f.setOutcome(rejection(status, code)); await f.render().retry();
    assert.equal(f.stored, saved, `${target} ${keyField} ${status} ${code}`);
  }
});
