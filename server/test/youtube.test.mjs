import assert from "node:assert/strict";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../src/app.ts";

test("authenticated video search validates queries and isolates provider errors", async (t) => {
  const original = process.env.YOUTUBE_API_KEY;
  delete process.env.YOUTUBE_API_KEY;
  t.after(() => {
    if (original === undefined) delete process.env.YOUTUBE_API_KEY;
    else process.env.YOUTUBE_API_KEY = original;
  });
  const server = createApp((req, res, next) =>
    req.headers.authorization ? next() : res.sendStatus(401)
  ).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const http = globalThis.fetch;
  const url = "http://127.0.0.1:" + server.address().port + "/api/youtube?query=";
  const search = (q) => http(url + q, { headers: { Authorization: "Bearer test" } });
  let result = { items: [{ id: { videoId: "abc_123-xyz" } }] };
  const provider = t.mock.method(globalThis, "fetch", async () => Response.json(result));
  assert.equal((await http(url + "test")).status, 401);
  for (const q of ["%20", "x".repeat(501), "a&query=b"])
    assert.equal((await search(q)).status, 400);
  assert.equal((await search("test")).status, 503);
  assert.equal(provider.mock.callCount(), 0);
  process.env.YOUTUBE_API_KEY = "private-key";
  assert.deepEqual(await (await search("C%2B%2B")).json(), { videoId: "abc_123-xyz" });
  const [target, options] = provider.mock.calls[0].arguments;
  assert.equal(target.searchParams.get("q"), "C++");
  assert.equal(target.searchParams.get("videoEmbeddable"), "true");
  assert.equal(target.searchParams.get("type"), "video");
  assert.equal(options.headers["X-Goog-Api-Key"], "private-key");
  result = { items: [] };
  assert.deepEqual(await (await search("none")).json(), { videoId: null });
  result = { items: [{ id: { videoId: "../bad" } }] };
  assert.equal((await search("invalid")).status, 502);
  provider.mock.mockImplementation(async () => new Response("private-key", { status: 403 }));
  const error = await search("quota");
  assert.equal(error.status, 502);
  assert.doesNotMatch(await error.text(), /private-key/);
});
