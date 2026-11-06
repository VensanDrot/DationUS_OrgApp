import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const exports = {};
vm.runInNewContext(
  ts.transpileModule(
    readFileSync(
      new URL("../src/lib/bookingCalendar.ts", import.meta.url),
      "utf8",
    ),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } },
  ).outputText,
  { exports, Intl, Date },
);
const base = {
  id: "a",
  worker_id: "w",
  branch_id: "b",
  branch_name_snapshot: "Branch",
  worker_name_snapshot: "Alex",
  branch_timezone_snapshot: "America/New_York",
  service_id: "s",
  status: "CONFIRMED",
  starts_at: "2026-10-03T13:00:00Z",
  ends_at: "2026-10-03T14:00:00Z",
  duration_minutes: 60,
  buffer_before_minutes: 15,
  buffer_after_minutes: 15,
};
test("calendar follows branch local date, midnight and DST", () => {
  assert.equal(
    exports.localMinutes("2026-10-03T04:00:00Z", "America/New_York"),
    0,
  );
  assert.equal(
    exports.localDate(new Date("2026-10-03T02:00:00Z"), "America/New_York"),
    "2026-10-02",
  );
  assert.equal(exports.shiftDate("2026-03-08", 1), "2026-03-09");
  for (const date of ["", "invalid", "2026-02-30", "2026-1-1"])
    assert.equal(exports.validCalendarDate(date), false);
  assert.equal(exports.validCalendarDate("2028-02-29"), true);
  const [event] = exports.calendarEvents(
    [
      {
        ...base,
        starts_at: "2026-03-08T06:30:00Z",
        ends_at: "2026-03-08T07:30:00Z",
      },
    ],
    "2026-03-08",
    "America/New_York",
  );
  assert.equal(event.start, 90);
  assert.equal(event.end, 210);
});
test("class attendees share an event and overlapping bookings retain separate lanes", () => {
  const events = exports.calendarEvents(
    [
      base,
      { ...base, id: "c1", class_session_id: "class", status: "CANCELLED" },
      { ...base, id: "c2", class_session_id: "class" },
    ],
    "2026-10-03",
    "America/New_York",
  );
  assert.equal(events.length, 2);
  assert.equal(events[1].attendee_count, 2);
  assert.equal(events[1].id, "c2");
  assert.equal(events[0].lane, 0);
  assert.equal(events[1].lane, 1);
  assert.equal(events[0].blockStart, 525);
  assert.equal(events[0].blockEnd, 615);
});
test("calendar clips overnight events and preserves inactive historical workers by branch", () => {
  const [event] = exports.calendarEvents(
    [
      {
        ...base,
        starts_at: "2026-10-04T03:30:00Z",
        ends_at: "2026-10-04T04:30:00Z",
      },
    ],
    "2026-10-03",
    "America/New_York",
  );
  assert.equal(event.start, 1410);
  assert.equal(event.end, 1440);
  const rows = exports.calendarRows(
    [base, { ...base, id: "b", branch_id: "other" }],
    [],
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[0].user.first_name, "Alex");
});
test("all day fetch follows pagination, deduplicates and refuses a silently incomplete result", async () => {
  const calls = [];
  const result = await exports.allCalendarPages(async (page) => {
    calls.push(page);
    return {
      items: page === 1 ? [{ id: "a" }] : [{ id: "a" }, { id: "b" }],
      has_more: page === 1,
    };
  });
  assert.deepEqual(calls, [1, 2]);
  assert.equal(result.length, 2);
  await assert.rejects(
    exports.allCalendarPages(async () => ({ items: [], has_more: true })),
    /Incomplete calendar/,
  );
});

test("worker calendar widths reset between overlapping clusters and touching visits", () => {
  const result = exports.appointmentLanes([
    { id: "later", start: 720, end: 780 },
    { id: "long", start: 540, end: 660 },
    { id: "overlap", start: 570, end: 600 },
    { id: "touch", start: 600, end: 630 },
    { id: "single", start: 660, end: 700 },
  ]);
  assert.deepEqual(
    JSON.parse(
      JSON.stringify(
        result.map(({ id, lane, laneCount }) => ({ id, lane, laneCount })),
      ),
    ),
    [
      { id: "long", lane: 0, laneCount: 2 },
      { id: "overlap", lane: 1, laneCount: 2 },
      { id: "touch", lane: 1, laneCount: 2 },
      { id: "single", lane: 0, laneCount: 1 },
      { id: "later", lane: 0, laneCount: 1 },
    ],
  );
});

test('calendar reuses timezone formatters across large renders and bounds the cache',()=>{
 const out={};let constructions=0;
 const IntlProxy={DateTimeFormat:function(...args){constructions++;return new Intl.DateTimeFormat(...args)}};
 vm.runInNewContext(ts.transpileModule(readFileSync('src/lib/bookingCalendar.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:out,Intl:IntlProxy,Date});
 const date=new Date('2026-10-12T16:00:00Z');
 for(let i=0;i<500;i++){assert.equal(out.localDate(date,'America/New_York'),'2026-10-12');assert.equal(out.localMinutes(date.toISOString(),'America/New_York'),720)}
 assert.equal(constructions,2);
 for(const zone of Intl.supportedValuesOf('timeZone').slice(0,70))out.localDate(date,zone);
 const before=constructions;out.localMinutes(date.toISOString(),'America/New_York');assert.equal(constructions,before+1);
});
