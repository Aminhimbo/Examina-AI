import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
process.env.ADMIN_SECRET = randomBytes(24).toString("hex");
process.env.DATA_DIR = mkdtempSync(join(tmpdir(), "examina-test-"));
const site = existsSync("app/page.tsx"),
  admin = existsSync("app/admin/page.tsx");
const { server } = await import("../server/index.mjs");
test("HTTP routes, session isolation and review moderation", async (t) => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    try {
      rmSync(process.env.DATA_DIR, { recursive: true, force: true });
    } catch {}
  });
  const url = "http://127.0.0.1:" + server.address().port;
  const get = globalThis.fetch;
  let cookie = "";
  async function call(path, action, payload = {}, code = 200) {
    const res = await get(url + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify({ action, ...payload }),
    });
    assert.equal(res.status, code, action);
    if (res.headers.has("set-cookie"))
      cookie = res.headers.get("set-cookie").split(";")[0];
    if (res.ok) return res.json();
  }
  const pub = (...a) => call("/api", ...a),
    manage = (...a) => call("/api/admin", ...a);
  if (existsSync("dist/index.html")) {
    assert.equal((await get(url + "/")).status, 200);
    assert.equal((await get(url + "/admin")).status, admin ? 200 : 404);
  }
  assert.equal((await get(url + "/.env")).status, 404);
  if (site) {
    await pub("admin", {}, 404);
    assert.equal((await pub("review", { stars: 2 })).status, "pending");
    assert.equal((await pub("review", { stars: 5 })).status, "published");
    assert.equal((await pub("public")).list.length, 1);
  } else await pub("public", {}, 404);
  if (!admin) {
    await manage("admin", {}, 404);
    return;
  }
  await manage("admin", {}, 401);
  await manage("login", { password: "wrong" }, 401);
  await manage("login", { password: process.env.ADMIN_SECRET });
  const { list } = await manage("admin");
  if (site) {
    const pending = list.find((r) => r.status === "pending");
    await manage("moderate", { id: pending.id, status: "published" });
    assert.equal((await pub("public")).list.length, 2);
    await manage("moderate", { id: pending.id, status: "rejected" });
    assert.equal((await pub("public")).list.length, 1);
    let choice = "positive";
    globalThis.fetch = async (endpoint, opts) => {
      assert.ok(endpoint.endsWith("/v1/systemone"));
      assert.equal(JSON.parse(opts.body).questions.sentiment.type, "choice");
      return Response.json({
        answers: { sentiment: { type: "choice", choice, confidence: 0.96 } },
      });
    };
    try {
      await manage("setup", { model: "jev-latest", key: "mock" });
      for (choice of ["positive", "negative", "neutral", "invalid"]) {
        const review = await pub("review", { stars: 5, body: "آزمون فارسی" });
        assert.equal(
          review.status,
          choice === "positive" ? "published" : "pending",
        );
      }
    } finally {
      globalThis.fetch = get;
    }
  }
  const old = cookie;
  await manage("logout");
  cookie = old;
  await manage("admin", {}, 401);
});
