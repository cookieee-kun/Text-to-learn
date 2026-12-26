import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { createApp } from "../src/app.ts";
import { requireUser } from "../src/middlewares/auth.middleware.ts";
import { readAuthSettings } from "../src/config/env.ts";

test("missing auth configuration fails closed", async (t) => {
  assert.throws(() => readAuthSettings({ NODE_ENV: "production" }));
  assert.throws(() => readAuthSettings({ AUTH0_DOMAIN: "tenant.example.com" }));
  const request = await start(t, createApp());
  assert.equal((await request()).status, 503);
});

async function start(t, app) {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  return (token) => fetch(`http://127.0.0.1:${server.address().port}/api/me`, {
    headers: token ? { Authorization: "Bearer " + token } : {},
  });
}

test("verify Auth0-style access tokens with isolated keys", async (t) => {
  const settings = readAuthSettings({ AUTH0_DOMAIN: "tenant.example.com", AUTH0_AUDIENCE: "courses" });
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const keys = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });
  const request = await start(t, createApp(requireUser(settings, keys)));
  const sign = (overrides, key = privateKey) => new SignJWT({
    sub: "auth0|123", iss: "https://tenant.example.com/", aud: "courses",
    exp: Math.floor(Date.now() / 1000) + 300, ...overrides,
  }).setProtectedHeader({ alg: "RS256" }).sign(key);
  const response = await request(await sign());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { sub: "auth0|123" });
  for (const token of [
    undefined, "invalid", await sign({ exp: 1 }), await sign({ aud: "other" }),
    await sign({ iss: "https://other.example.com/" }), await sign({ sub: "" }),
    await sign({ exp: undefined }), await sign({}, (await generateKeyPair("RS256")).privateKey),
  ]) {
    assert.equal((await request(token)).status, 401);
  }
});
