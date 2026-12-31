// Local integration host for the built web starter and an iPhone simulator.
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join } from "node:path";
import { openQueue } from "./queue.mjs";

const media = { js: "text/javascript", css: "text/css", woff2: "font/woff2" };
async function serveApp(res, url, dist) {
  const page = url === "/shared";
  const asset = /^\/assets\/[\w.-]+\.(js|css|woff2)$/.exec(url);
  if (!page && !asset) return res.writeHead(404).end();
  try {
    const file = await readFile(join(dist, page ? "index.html" : url));
    res.writeHead(200, { "Content-Type": page ? "text/html; charset=utf-8" : media[asset[1]] });
    res.end(file);
  } catch {
    res.writeHead(404).end("Build the web app first.");
  }
}

async function body(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4096) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    return null;
  }
}

export function createHost({
  hostCode,
  viewerCode,
  database = ":memory:",
  dist = join(import.meta.dirname, "dist"),
  now = Date.now,
  sessionMs = 30 * 60 * 1000,
}) {
  if (!hostCode?.trim() || !viewerCode?.trim() || hostCode === viewerCode)
    throw new Error("Set distinct REZLY_HOST_CODE and REZLY_VIEWER_CODE values.");
  const sessions = new Map();
  const queue = openQueue(database);
  const server = createServer(async (req, res) => {
    const { method, url, headers } = req;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const respond = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    try {
      const host = `127.0.0.1:${req.socket.localPort}`;
      if (headers.host !== host || (headers.origin && headers.origin !== `http://${host}`))
        return respond(403, {});
      if (method === "GET" && url === "/") return res.writeHead(302, { Location: "/shared" }).end();
      if (method === "GET" && !url.startsWith("/api/")) return await serveApp(res, url, dist);
      // Finish reading before checking expiry. No await between authorization and commit.
      const input = method === "POST" ? await body(req) : undefined;
      if (method === "POST" && !input) return respond(400, {});
      if (method === "POST" && url === "/api/session") {
        const role = input.code === hostCode ? "host" : input.code === viewerCode ? "viewer" : null;
        if (!role) return respond(401, {});
        for (const [id, session] of sessions) if (session.expires <= now()) sessions.delete(id);
        const token = randomBytes(32).toString("hex");
        sessions.set(token, { role, expires: now() + sessionMs });
        return respond(200, { token, role });
      }
      const token = /^Bearer ([a-f0-9]{64})$/.exec(headers.authorization)?.[1];
      const session = sessions.get(token);
      if (!session || now() >= session.expires) return respond(401, {});
      if (method === "DELETE" && url === "/api/session") {
        sessions.delete(token);
        return respond(200, {});
      }
      if (url === "/api/waitlist" && (method === "GET" || method === "POST")) {
        if (method === "POST" && session.role !== "host") return respond(403, {});
        return respond(...queue.execute(input));
      }
      respond(404, {});
    } catch {
      respond(500, { error: "Could not complete the request." });
    }
  });
  server.once("close", queue.close);
  return server;
}

if (import.meta.main) {
  const server = createHost({
    hostCode: process.env.REZLY_HOST_CODE,
    viewerCode: process.env.REZLY_VIEWER_CODE,
    database: process.env.REZLY_DATABASE,
  });
  server.listen(Number(process.env.PORT ?? 4191), "127.0.0.1", () => {
    console.log(`http://127.0.0.1:${server.address().port}`);
  });
}
