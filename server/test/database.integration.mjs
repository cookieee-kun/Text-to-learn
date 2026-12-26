import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { randomUUID } from "node:crypto";
import test from "node:test";
import mongoose from "mongoose";

const uri = "mongodb://127.0.0.1:27018/text_to_learn_test";
const compose = (...args) => execFileSync("docker", ["compose", ...args], { timeout: 90000 });

test("local database outage, recovery, persistence and shutdown", async (t) => {
  const db = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 5000 }).asPromise();
  const probes = db.collection("probes");
  const marker = randomUUID();
  await probes.insertOne({ marker });
  t.after(async () => {
    try { await probes.deleteOne({ marker }); }
    finally { await db.close(); }
  });

  const api = spawn(process.execPath, ["server/dist/server.js"], {
    env: { ...process.env, PORT: "31987", MONGODB_URI: uri },
    stdio: ["ignore", "inherit", "inherit"],
  });
  t.after(() => { if (api.exitCode === null) api.kill(); });
  const status = async (path) => (await fetch("http://127.0.0.1:31987/api/" + path,
    { signal: AbortSignal.timeout(4000) })).status;
  async function expectReady(code) {
    for (let i = 0; i < 30; i++) {
      if (api.exitCode !== null) assert.fail("API exited unexpectedly");
      if (await status("ready").catch(() => 0) === code) return;
      await delay(500);
    }
    assert.fail("Expected readiness HTTP " + code);
  }
  await expectReady(200);
  try {
    compose("stop", "mongo");
    await expectReady(503);
    assert.equal(await status("health"), 200);
  } finally {
    compose("up", "-d", "--wait", "mongo");
  }
  await expectReady(200);
  assert.ok(await probes.findOne({ marker }));
  const exited = once(api, "exit");
  api.kill("SIGTERM");
  assert.equal((await exited)[0], 0);
});
