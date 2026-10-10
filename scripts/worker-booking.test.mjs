import { Buffer } from "node:buffer";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const output = ts.transpileModule(
  readFileSync(
    new URL("../src/lib/workerBookingDraft.ts", import.meta.url),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.ESNext } },
).outputText;
const {
  shouldResolveBookingFailure,
  resolveBookingDraft,
  restoreOwnBooking,
  bookingDate,
  workerAvailabilityMessage,
  canCheckOutsideHours,
} = await import(
  "data:text/javascript;base64," + Buffer.from(output).toString("base64")
);
test("known errors trigger resolution; uncertain transport and server errors retain retry identity", () => {
  for (const status of [undefined, 401, 408, 428, 429, 500, 502, 503])
    assert.equal(shouldResolveBookingFailure(status), false);
  for (const status of [400, 403, 404, 409, 422])
    assert.equal(shouldResolveBookingFailure(status), true);
});
test("restoring walk-in and phone requests retains their exact retry identity and original customer", () => {
  for (const channel of ["WALK_IN", "PHONE"]) {
    const draft = {
      branch_id: "branch",
      service_id: "service",
      channel,
      creation_idempotency_key: "original-key",
      new_customer: { first_name: "Visitor", phone: "+15555550100" },
      ...(channel === "PHONE" ? { starts_at: "2026-10-20T12:00:00Z" } : {}),
    };
    assert.deepEqual(restoreOwnBooking(JSON.stringify(draft)), draft);
  }
  assert.equal(restoreOwnBooking(null), null);
  assert.throws(() => restoreOwnBooking("{}"));
  assert.throws(() => restoreOwnBooking("bad-json"));
});
test("booking dates use the branch time zone", () => {
  for (const zone of ["America/New_York", "Pacific/Honolulu", "Asia/Tokyo"]) {
    const expected = new Intl.DateTimeFormat("en-CA", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    assert.equal(bookingDate(zone), expected);
  }
});

test("only a server-confirmed outcome allows discarding the original request", async () => {
  const payload = { creation_idempotency_key: "original-key" };
  for (const status of ["CREATED", "CANCELLED"]) {
    let cleared = 0;
    assert.equal(
      await resolveBookingDraft(
        payload,
        async (body) => {
          assert.equal(body, payload);
          assert.equal(cleared, 0);
          return { status };
        },
        () => {
          cleared++;
        },
      ),
      status,
    );
    assert.equal(cleared, 1);
  }
  for (const result of [undefined, null, {}, { status: "OPEN" }, "CANCELLED"]) {
    let cleared = false;
    await assert.rejects(
      resolveBookingDraft(
        payload,
        async () => result,
        () => {
          cleared = true;
        },
      ),
    );
    assert.equal(cleared, false);
  }
  let cleared = false;
  await assert.rejects(
    resolveBookingDraft(
      payload,
      async () => {
        throw new Error("offline");
      },
      () => {
        cleared = true;
      },
    ),
  );
  assert.equal(cleared, false);
  await assert.rejects(
    resolveBookingDraft(
      payload,
      async () => ({ status: "CREATED" }),
      () => {
        throw new Error("storage unavailable");
      },
    ),
  );
});

test("unavailable walk-ins explain alternatives while limits and missing prices cannot be overridden", () => {
  assert.match(
    workerAvailabilityMessage("WALK_IN", "AVAILABLE"),
    /start this service now/,
  );
  assert.match(workerAvailabilityMessage("PHONE", "AVAILABLE"), /another date/);
  assert.match(
    workerAvailabilityMessage("PHONE", "BRANCH_CLOSED", true),
    /remain blocked/,
  );
  for (const status of [
    "DAILY_LIMIT_REACHED",
    "PRICE_UNAVAILABLE",
    "SERVICE_INACTIVE",
    "ADDON_UNAVAILABLE",
  ])
    assert.equal(canCheckOutsideHours(status), false);
  assert.equal(canCheckOutsideHours("NOT_SCHEDULED"), true);
  const pending = {
    branch_id: "branch",
    service_id: "service",
    channel: "PHONE",
    customer_id: "customer",
    creation_idempotency_key: "original",
    allow_schedule_override: true,
    override_reason: "Agreed extra working hours",
  };
  assert.deepEqual(restoreOwnBooking(JSON.stringify(pending)), pending);
});
