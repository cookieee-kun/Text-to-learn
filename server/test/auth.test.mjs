import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { decodeJwt, exportJWK, generateKeyPair, SignJWT } from "jose";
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
  return (token) =>
    fetch(`http://127.0.0.1:${server.address().port}/api/me`, {
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
}

test("verify Auth0-style access tokens with isolated keys", async (t) => {
  const settings = readAuthSettings({
    AUTH0_DOMAIN: "tenant.example.com",
    AUTH0_AUDIENCE: "courses",
  });
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const keys = await exportJWK(publicKey);
  const request = await start(
    t,
    createApp(
      requireUser(settings, keys, async (_, token) => ({
        sub: decodeJwt(token).sub,
        name: "Test",
        email: "user@example.org",
      })),
    ),
  );
  const sign = (overrides, key = privateKey) =>
    new SignJWT({
      sub: "auth0|123",
      iss: "https://tenant.example.com/",
      aud: "courses",
      exp: Math.floor(Date.now() / 1000) + 300,
      ...overrides,
    })
      .setProtectedHeader({ alg: "RS256" })
      .sign(key);
  const response = await request(await sign());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    sub: "auth0|123",
    name: "Test",
    email: "user@example.org",
  });
  const mismatch = await start(
    t,
    createApp(requireUser(settings, keys, async () => ({ sub: "different" }))),
  );
  assert.equal((await mismatch(await sign())).status, 401);
  const outage = await start(
    t,
    createApp(
      requireUser(settings, keys, async () => {
        throw new Error("offline");
      }),
    ),
  );
  assert.equal((await outage(await sign())).status, 503);
  for (const token of [
    undefined,
    "invalid",
    await sign({ exp: 1 }),
    await sign({ aud: "other" }),
    await sign({ iss: "https://other.example.com/" }),
    await sign({ sub: "" }),
    await sign({ exp: undefined }),
    await sign({}, (await generateKeyPair("RS256")).privateKey),
  ]) {
    assert.equal((await request(token)).status, 401);
  }
});

test("userinfo request uses the issuer, bearer token and only returns profile fields", async (t) => {
  const { getUserInfo } = await import("../src/services/auth0.service.ts");
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.href, "https://tenant.example.com/userinfo");
    assert.equal(options.headers.Authorization, "Bearer example");
    return Response.json({
      sub: "abc",
      email: "learner@example.org",
      name: "Alex",
      picture: "unused",
    });
  });
  assert.deepEqual(
    await getUserInfo("https://tenant.example.com/", "example"),
    { sub: "abc", name: "Alex", email: "learner@example.org" },
  );
});
