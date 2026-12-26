import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.ts";
const app = createApp();

test("health endpoint responds without external services", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("readiness fails when MongoDB is disconnected", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/ready`);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: "unavailable" });
});

test("invalid API port and non-MongoDB URI fail validation", async () => {
  const { environment } = await import("../src/config/env.ts");
  assert.equal(environment.safeParse({ PORT: "65536" }).success, false);
  assert.equal(environment.safeParse({ MONGODB_URI: "http://localhost" }).success, false);
});
