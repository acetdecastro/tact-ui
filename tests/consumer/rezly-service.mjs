import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { createHost } from "../../apps/showcase/starters/web/server.mjs";

const options = { hostCode: "test-host", viewerCode: "test-viewer" };
const add = (name = "Noor") => ({
  version: 0,
  requestId: crypto.randomUUID(),
  action: "add",
  party: { id: crypto.randomUUID(), name, size: 2, seated: false },
});

async function start(t, config) {
  const host = createHost({ ...options, ...config });
  host.listen(0, "127.0.0.1");
  await once(host, "listening");
  t.after(() => host.listening && new Promise((resolve) => host.close(resolve)));
  const base = `http://127.0.0.1:${host.address().port}/api`;
  const request = (path, method, data, token) =>
    fetch(`${base}/${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(data),
    });
  const login = async (code) => {
    const response = await request("session", "POST", { code });
    assert.equal(response.status, 200);
    const { token } = await response.json();
    return {
      read: () => request("waitlist", "GET", undefined, token),
      write: (change) => request("waitlist", "POST", change, token),
      logout: () => request("session", "DELETE", undefined, token),
    };
  };
  return { host, request, login };
}

test("explicit roles, revocation and session expiry protect the shared list", async (t) => {
  assert.throws(() => createHost({ hostCode: "x", viewerCode: "x" }), /distinct/);
  let clock = 0;
  const { login, request } = await start(t, { now: () => clock, sessionMs: 30 });
  assert.equal((await request("session", "POST", { code: "wrong" })).status, 401);
  assert.equal((await request("waitlist", "GET")).status, 401);
  const viewer = await login(options.viewerCode);
  assert.equal((await viewer.write(add())).status, 403);
  assert.deepEqual(await (await viewer.read()).json(), { version: 0, parties: [] });
  assert.equal((await viewer.logout()).status, 200);
  assert.equal((await viewer.read()).status, 401);
  const host = await login(options.hostCode);
  clock = 30;
  assert.equal((await host.write(add())).status, 401);
  assert.equal((await host.read()).status, 401);
});

test("invalid parties and malformed changes cannot alter a snapshot", async (t) => {
  const { login } = await start(t);
  const host = await login(options.hostCode);
  const change = add();
  for (const fields of [
    { name: "  " },
    { name: "x".repeat(81) },
    { size: 0 },
    { size: 13 },
    { size: 1.5 },
    { id: "bad" },
    { seated: true },
  ]) {
    const response = await host.write({ ...change, party: { ...change.party, ...fields } });
    assert.equal(response.status, 400);
  }
  for (const patch of [{ action: "delete" }, { action: "move" }, { requestId: 42 }, { version: -1 }])
    assert.equal((await host.write({ ...change, ...patch })).status, 400);
  assert.deepEqual(await (await host.read()).json(), { version: 0, parties: [] });
});

test("two hosts race to seat a party and a stale clear cannot erase new work", async (t) => {
  const { login } = await start(t);
  const first = await login(options.hostCode);
  const second = await login(options.hostCode);
  const change = add();
  assert.equal((await first.write(change)).status, 200);
  const seat = { id: change.party.id.toUpperCase(), version: 1, action: "move", seated: true };
  const results = await Promise.all(
    [first, second].map((client) => client.write({ ...seat, requestId: crypto.randomUUID() })),
  );
  assert.deepEqual(results.map((res) => res.status).sort(), [200, 409]);
  const snapshot = { version: 2, parties: [{ ...change.party, seated: true }] };
  for (const response of results) assert.deepEqual(await response.json(), snapshot);
  assert.equal((await second.write({ ...add("Sal"), version: 2 })).status, 200);
  const clear = { requestId: crypto.randomUUID(), version: 2, action: "clear" };
  const conflict = await first.write(clear);
  assert.equal(conflict.status, 409);
  assert.equal((await conflict.json()).parties.length, 2);
  const result = await first.write({ ...clear, version: 3 });
  assert.deepEqual(
    (await result.json()).parties.map((p) => p.name),
    ["Sal"],
  );
});

test("a lost response can be retried after restart without replaying a write", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "rezly-"));
  const database = join(folder, "test.sqlite");
  try {
    const first = await start(t, { database });
    const client = await first.login(options.hostCode);
    const change = add();
    assert.equal((await client.write(change)).status, 200);
    await new Promise((resolve) => first.host.close(resolve));
    const next = await start(t, { database });
    const recovered = await next.login(options.hostCode);
    assert.equal((await recovered.write({ ...add("Lee"), version: 1 })).status, 200);
    const replay = await recovered.write(change);
    assert.equal(replay.status, 200);
    assert.deepEqual(
      (await replay.json()).parties.map((p) => p.name),
      ["Noor", "Lee"],
    );
    assert.equal((await recovered.write({ ...change, party: add("Alex").party })).status, 409);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
