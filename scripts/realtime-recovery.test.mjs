import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function fixture() {
  const timers = new Map();
  let counter = 0;
  const socket = new EventEmitter();
  socket.active = false;
  socket.calls = 0;
  socket.connect = () => { socket.calls++; return socket; };
  const exports = {};
  vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/realtimeRecovery.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, {
    exports,
    setTimeout: (fn, ms) => { const id = ++counter; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => timers.delete(id),
  });
  const dispose = exports.recoverRealtime(socket);
  const next = () => {
    assert.equal(timers.size, 1);
    const [id, timer] = [...timers][0]; timers.delete(id); timer.fn(); return timer.ms;
  };
  const temporary = () => socket.emit("connect_error", Object.assign(new Error("temporary"), { data: { code: "REALTIME_UNAVAILABLE" } }));
  return { socket, timers, dispose, next, temporary };
}

test("the same socket retries outage handshakes and resumes after recovery", () => {
  const f = fixture();
  f.socket.emit("disconnect", "io server disconnect");
  assert.equal(f.next(), 500); assert.equal(f.socket.calls, 1);
  f.temporary(); assert.equal(f.next(), 1000);
  f.temporary(); assert.equal(f.next(), 2000);
  f.socket.emit("connect");
  assert.equal(f.timers.size, 0);
  f.socket.emit("disconnect", "io server disconnect");
  assert.equal(f.next(), 500, "successful authorization resets backoff");
  f.dispose();
});

test("a revoked/unauthorized handshake stops retries even with an outage timer pending", () => {
  const f = fixture(); f.temporary();
  f.socket.emit("connect_error", new Error("Unauthorized"));
  assert.equal(f.timers.size, 0); assert.equal(f.socket.calls, 0);
  f.dispose();
});

test("outage retries are deduplicated and capped at thirty seconds", () => {
  const f = fixture();
  const delays = [];
  for (let i = 0; i < 10; i++) { f.temporary(); f.temporary(); delays.push(f.next()); }
  assert.deepEqual(delays, [500, 1000, 2000, 4000, 8000, 16000, 30000, 30000, 30000, 30000]);
  f.dispose();
});

test("unmount or account replacement cancels timers and stale callbacks", () => {
  const f = fixture(); f.temporary();
  const callback = [...f.timers.values()][0].fn;
  f.dispose(); callback();
  assert.equal(f.timers.size, 0); assert.equal(f.socket.calls, 0);
  assert.equal(f.socket.listenerCount("connect"), 0);
  assert.equal(f.socket.listenerCount("disconnect"), 0);
  assert.equal(f.socket.listenerCount("connect_error"), 0);
  f.socket.emit("disconnect", "io server disconnect");
  assert.equal(f.timers.size, 0);
});

test("client cleanup and ordinary network failure do not create a manual reconnect loop", () => {
  const f = fixture();
  f.socket.emit("disconnect", "io client disconnect");
  f.socket.emit("disconnect", "transport close");
  f.socket.active = true;
  f.socket.emit("connect_error", new Error("network unavailable"));
  assert.equal(f.timers.size, 0); f.dispose();
});

test("unknown server errors are not treated as temporary authorization failures", () => {
  const f = fixture();
  f.socket.emit("connect_error", Object.assign(new Error("denied"), { data: { code: "FORBIDDEN" } }));
  assert.equal(f.timers.size, 0); f.dispose();
});


test("an actual Socket.IO client recovers the same socket after outage rejection and stops on revocation", { timeout: 15_000 }, async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const { Server: WebSocketServer } = require("ws");
  const { io } = require("socket.io-client");
  const { once } = await import("node:events");
  const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const until = async predicate => {
    const deadline = Date.now() + 5000;
    while (!predicate()) {
      assert.ok(Date.now() < deadline, "timed out waiting for client recovery");
      await delay(20);
    }
  };
  let mode = "open", handshakes = 0, connections = 0, temporaryErrors = 0, denied = 0;
  server.on("connection", transport => {
    transport.send('0' + JSON.stringify({ sid: "fixture-engine", upgrades: [], pingInterval: 60000, pingTimeout: 60000, maxPayload: 100000 }));
    transport.on("message", data => {
      if (!data.toString().startsWith("40")) return;
      handshakes++;
      if (mode === "open") transport.send('40' + JSON.stringify({ sid: "fixture-socket" }));
      else transport.send('44' + JSON.stringify(mode === "outage"
        ? { message: "Realtime temporarily unavailable", data: { code: "REALTIME_UNAVAILABLE" } }
        : { message: "Unauthorized" }));
    });
  });
  let socket, dispose;
  try {
    await once(server, "listening");
    const exports = {};
    vm.runInNewContext(ts.transpileModule(readFileSync("src/lib/realtimeRecovery.ts", "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText, { exports, setTimeout, clearTimeout });
    socket = io(`http://127.0.0.1:${server.address().port}`, { transports: ["websocket"], autoConnect: false, forceNew: true });
    dispose = exports.recoverRealtime(socket);
    socket.on("connect", () => connections++);
    socket.on("connect_error", error => {
      if (error.data?.code === "REALTIME_UNAVAILABLE") temporaryErrors++;
      else denied++;
    });
    socket.connect();
    await until(() => connections === 1);
    mode = "outage";
    for (const transport of server.clients) transport.send("41");
    await until(() => temporaryErrors > 0);
    assert.equal(socket.active, false, "middleware rejection disables the built-in reconnect loop");
    mode = "open";
    await until(() => connections === 2);
    assert.equal(socket.connected, true, "the original client object recovers");
    mode = "revoked";
    for (const transport of server.clients) transport.send("41");
    await until(() => denied > 0);
    const attemptsAtDenial = handshakes;
    await delay(1200);
    assert.equal(handshakes, attemptsAtDenial, "revoked credentials must not be retried");
    assert.equal(socket.connected, false);
  } finally {
    dispose?.(); socket?.disconnect();
    for (const transport of server.clients) transport.terminate();
    await new Promise(resolve => server.close(resolve));
  }
});
