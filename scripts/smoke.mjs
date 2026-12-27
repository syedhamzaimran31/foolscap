import assert from "node:assert/strict";

const base = new URL(process.argv[2]);
const keep = process.argv.includes("--keep");
const cookies = new Map();
const created = [];

async function request(user, method, path, body, status = 200, extraHeaders = {}) {
  const form = body instanceof FormData;
  const headers = { Origin: base.origin, ...extraHeaders };
  if (cookies.has(user)) headers.Cookie = cookies.get(user);
  if (body && !form) headers["Content-Type"] = "application/json";
  const response = await fetch(new URL("/api/" + path, base), {
    method, headers, body: form ? body : JSON.stringify(body), redirect: "error",
  });
  const label = `${user} ${method} ${path}`;
  assert.equal(response.status, status, `${label} expected ${status}, got ${response.status}`);
  if (path === "session") {
    const cookie = response.headers.getSetCookie().find((value) => value.startsWith("foolscap_session="));
    assert.ok(cookie, `${user} did not receive a session cookie`);
    cookies.set(user, cookie.split(";")[0]);
  }
  const result = await response.json();
  console.log(`OK ${label} (${status})`);
  return result;
}

async function create(path, body) {
  const { id } = await request("maya", "POST", path, body);
  assert.ok(id, "Missing document id");
  const route = "documents/" + encodeURIComponent(id);
  created.push(route);
  return route;
}

function formatted(text) {
  return { type: "doc", content: [{ type: "paragraph", content: [
    { type: "text", text, marks: [{ type: "bold" }] },
  ] }] };
}

async function smoke() {
  await Promise.all(["maya", "omar", "priya"].map((userId) =>
    request(userId, "POST", "session", { userId })));
  const path = await create("documents", { title: "Smoke test" });
  const initial = await request("maya", "GET", path);
  assert.equal(initial.access, "OWNER");
  const content = formatted("First draft");
  const saved = await request("maya", "PATCH", path, { content, version: initial.version });
  assert.equal(saved.version, initial.version + 1);
  assert.deepEqual((await request("maya", "GET", path)).content, content);
  console.log("OK formatting persisted");

  const form = new FormData();
  form.set("file", new Blob(["# Imported"], { type: "text/markdown" }), "Smoke.md");
  const imported = await request("maya", "GET", await create("documents/import", form));
  assert.equal(imported.title, "Smoke");
  assert.deepEqual(imported.content.content[0], {
    type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Imported" }],
  });
  console.log("OK Markdown heading imported");

  const shares = path + "/shares";
  await request("maya", "PUT", shares, { userId: "omar", role: "EDITOR" });
  const shared = await request("omar", "GET", path);
  assert.equal(shared.access, "EDITOR");
  assert.equal(shared.version, saved.version);
  const edit = { content: formatted("Omar's edit"), version: shared.version };
  await request("omar", "PATCH", path, edit);
  await request("maya", "PATCH", path, { content, version: saved.version }, 409);
  const latest = await request("maya", "GET", path);
  assert.deepEqual(latest.content, edit.content);
  assert.equal(latest.version, saved.version + 1);
  console.log("OK stale save preserved Omar's edit");
  await request("priya", "GET", path, undefined, 404);
  await request("omar", "POST", "documents", { content }, 401, { "x-expected-user": "maya" });
  await request("omar", "PUT", shares, { userId: "omar", role: "VIEWER" }, 403);
  await request("maya", "PUT", shares, { userId: "omar", role: "VIEWER" });
  await request("omar", "PATCH", path, { content, version: latest.version }, 403);
  if (keep) return;
  await request("maya", "DELETE", shares, { userId: "omar" });
  await request("omar", "GET", path, undefined, 404);
  await request("omar", "PATCH", path, { content, version: latest.version }, 404);
}

function fail(error) {
  console.error("FAIL", error.message.split("\n")[0]);
  process.exitCode = 1;
}

try {
  await smoke();
} catch (error) {
  fail(error);
} finally {
  if (!keep) for (const path of created) await request("maya", "DELETE", path).catch(fail);
}
