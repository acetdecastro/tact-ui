import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";

const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const validId = (id) => typeof id === "string" && uuid.test(id);

// Normalize the wire format before comparing retries from different clients.
function command(input) {
  if (!validId(input?.requestId) || !Number.isSafeInteger(input.version) || input.version < 0) return;
  switch (input.action) {
    case "add": {
      const { id, name, size, seated } = input.party ?? {};
      if (
        !validId(id) ||
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 80 ||
        !Number.isInteger(size) ||
        size < 1 ||
        size > 12 ||
        seated !== false
      )
        return;
      return ["add", id.toLowerCase(), name.trim(), size];
    }
    case "move":
      if (validId(input.id) && typeof input.seated === "boolean")
        return ["move", input.id.toLowerCase(), Number(input.seated)];
      break;
    case "clear":
      return ["clear"];
  }
}

export function openQueue(path) {
  const db = new DatabaseSync(path);
  db.exec(`
    CREATE TABLE IF NOT EXISTS parties (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, size INTEGER NOT NULL, seated INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS receipts (
      version INTEGER PRIMARY KEY, request TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL
    ) STRICT;
  `);
  const revision = db.prepare("SELECT coalesce(max(version), 0) AS version FROM receipts");
  const list = db.prepare("SELECT * FROM parties ORDER BY rowid");
  const receipt = db.prepare("SELECT fingerprint FROM receipts WHERE request = ?");
  const record = db.prepare("INSERT INTO receipts (request, fingerprint) VALUES (?, ?)");
  const insert = db.prepare("INSERT OR IGNORE INTO parties VALUES (?, ?, ?, 0)");
  const move = db.prepare("UPDATE parties SET seated = ? WHERE id = ? AND seated <> ?");
  const clear = db.prepare("DELETE FROM parties WHERE seated = 1");

  function snapshot() {
    return {
      version: revision.get().version,
      parties: list.all().map((party) => ({ ...party, seated: Boolean(party.seated) })),
    };
  }

  // Keep the version check, mutation and receipt atomic, including across restarts.
  function apply(input, change) {
    const request = input.requestId.toLowerCase();
    const fingerprint = createHash("sha256").update(JSON.stringify(change)).digest("hex");
    const prior = receipt.get(request);
    if (prior) return prior.fingerprint === fingerprint ? 200 : 409;
    if (input.version !== revision.get().version) return 409;
    const [action, id, value, size] = change;
    const result =
      action === "add"
        ? insert.run(id, value, size)
        : action === "move"
          ? move.run(value, id, value)
          : clear.run();
    if (!result.changes) return 409;
    record.run(request, fingerprint);
    return 200;
  }

  return {
    close: () => db.close(),
    execute(input) {
      const change = input === undefined ? null : command(input);
      if (change === undefined) return [400, { error: "Invalid waitlist change." }];
      db.exec(change ? "BEGIN IMMEDIATE" : "BEGIN");
      try {
        const status = change ? apply(input, change) : 200;
        const result = snapshot();
        db.exec("COMMIT");
        return [status, result];
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  };
}
