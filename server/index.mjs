import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve, extname } from "node:path";
import { POST as user } from "../app/api/route.ts";
import { POST as admin } from "../app/api/admin/route.ts";
const root = resolve("dist");
const site = existsSync("app/page.tsx"),
  panel = existsSync("app/admin/page.tsx");
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || (site ? 3000 : 3001));
const mime = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
export const server = createServer(async (req, res) => {
  const end = (code, msg) => {
    res.writeHead(code);
    res.end(msg);
  };
  try {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname.replace(/\/$/, "") || "/";
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    if (path === "/api" || path === "/api/admin") {
      if (req.method !== "POST") return end(405);
      if ((path === "/api/admin" && !panel) || (path === "/api" && !site))
        return end(404);
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 13000000) return end(413);
        chunks.push(chunk);
      }
      const headers = new Headers({
        "content-type": req.headers["content-type"] || "",
        "client-address": req.socket.remoteAddress || "unknown",
        cookie: req.headers.cookie || "",
      });
      if (req.headers.origin) headers.set("origin", req.headers.origin);
      const origin = process.env.PUBLIC_ORIGIN || "http://" + req.headers.host;
      const input = new Request(origin + path, {
        method: "POST",
        headers,
        body: Buffer.concat(chunks),
      });
      const reply = await (path === "/api" ? user : admin)(input);
      reply.headers.forEach((v, k) => res.setHeader(k, v));
      return end(reply.status, Buffer.from(await reply.arrayBuffer()));
    }
    if (!["GET", "HEAD"].includes(req.method)) return end(405);
    if (path === "/" && !site) {
      res.writeHead(302, { Location: "/admin" });
      return res.end();
    }
    if (path === "/admin" && !panel) return end(404);
    const rel =
      path === "/" || path === "/admin" ? "index.html" : path.slice(1);
    if (
      !/^[a-zA-Z0-9._/-]+$/.test(rel) ||
      rel.includes("..") ||
      rel.startsWith("/")
    )
      return end(404);
    const file = resolve(root, rel);
    if (!(await stat(file).catch(() => null))?.isFile()) return end(404);
    const data = await readFile(file);
    res.setHeader(
      "Content-Type",
      mime[extname(file)] || "application/octet-stream",
    );
    return end(200, data);
  } catch {
    return end(500, "Request failed");
  }
});
if (import.meta.main)
  server.listen(port, host, () =>
    console.log("Examina listening on http://" + host + ":" + port),
  );
