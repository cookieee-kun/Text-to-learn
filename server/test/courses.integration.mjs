import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import mongoose from "mongoose";
import { decodeJwt, exportJWK, generateKeyPair, SignJWT } from "jose";
import { createApp } from "../src/app.ts";
import { requireUser } from "../src/middlewares/auth.middleware.ts";
import { connectDatabase } from "../src/config/database.ts";
import { Course } from "../src/models/course.model.ts";
import { Lesson } from "../src/models/lesson.model.ts";
import { Module } from "../src/models/module.model.ts";
import { courseRepository } from "../src/dao/course.dao.ts";
import { completion, syllabus, lessonDetails } from "./generation.fixture.mjs";
import { outline } from "./outline.fixture.mjs";

test("course CRUD, pagination and owner isolation against local MongoDB", async (t) => {
  await connectDatabase("mongodb://127.0.0.1:27018/text_to_learn_test");
  const owner = randomUUID();
  const other = randomUUID();
  t.after(async () => {
    try {
      for (const creator of [owner, other]) {
        for (const id of await Course.distinct("_id", { creator }))
          await courseRepository(creator).remove(String(id));
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await Course.init();
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const keys = await exportJWK(publicKey);
  const settings = { domain: "tenant.example.com", audience: "courses" };
  const token = (sub) =>
    new SignJWT({ sub })
      .setProtectedHeader({ alg: "RS256" })
      .setIssuer("https://tenant.example.com/")
      .setAudience(settings.audience)
      .setExpirationTime("5m")
      .sign(privateKey);
  const alice = await token(owner);
  const bob = await token(other);
  const server = createApp(
    requireUser(settings, keys, async (_, token) => ({
      sub: decodeJwt(token).sub,
      name: "Test",
      email: "user@example.org",
    })),
  ).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  async function request(
    status,
    method,
    path = "",
    body,
    auth = alice,
    endpoint = "courses",
  ) {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/${endpoint}${path}`,
      {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(auth && { Authorization: "Bearer " + auth }),
        },
        body: JSON.stringify(body),
      },
    );
    const data = status === 204 ? await response.text() : await response.json();
    assert.equal(
      response.status,
      status,
      method + " " + path + " " + JSON.stringify(data),
    );
    return data;
  }

  await request(401, "GET", "", undefined, null);
  await request(400, "POST", "", { ...outline(), owner: other });
  await request(400, "POST", "", outline(7));
  await request(400, "GET", "/invalid");
  await request(400, "PATCH", "/invalid", { title: "Edited" });
  await request(400, "DELETE", "/invalid");
  await request(400, "GET", "?limit=51");
  const fixture = outline(6, 5);
  fixture.tags = ["  web  "];
  const saved = await request(201, "POST", "", fixture, alice, "save-course");
  assert.equal(
    (await request(200, "GET", "", undefined, alice, "user-courses")).items[0]
      ._id,
    saved._id,
  );
  const path = "/" + saved._id;
  assert.equal(saved.creator, undefined);
  assert.deepEqual(saved.tags, ["web"]);
  const raw = await Course.findById(saved._id).select("+creator").lean();
  assert.equal(raw.creator, owner);
  assert.equal(String(raw.modules[0]), saved.modules[0]._id);
  const section = await Module.findById(raw.modules[0]).lean();
  assert.equal(String(section.course), saved._id);
  const lesson = await Lesson.findById(section.lessons[0]).lean();
  assert.equal(String(lesson.module), String(section._id));
  assert.equal(lesson.isEnriched, false);
  assert.deepEqual(lesson.content, []);
  assert.deepEqual(await request(200, "GET", "/lesson/" + lesson._id), saved);
  await request(404, "GET", "/lesson/" + lesson._id, undefined, bob);
  assert.deepEqual(await request(200, "GET", path), saved);
  assert.deepEqual(
    JSON.parse(JSON.stringify(saved.modules), (key, value) =>
      ["_id", "content", "isEnriched"].includes(key) ? undefined : value,
    ),
    fixture.modules,
  );
  const ids = saved.modules.flatMap((m) => [
    m._id,
    ...m.lessons.map((l) => l._id),
  ]);
  assert.equal(new Set(ids).size, 36);
  assert.ok(ids.every((id) => /^[a-f0-9]{24}$/.test(id)));

  assert.deepEqual((await request(200, "GET", "", undefined, bob)).items, []);
  await request(404, "GET", path, undefined, bob);
  await request(404, "PATCH", path, { title: "Other" }, bob);
  await request(404, "DELETE", path, undefined, bob);
  await request(400, "PATCH", path, { owner: other });
  const updated = await request(200, "PATCH", path, { title: "Edited" });
  assert.equal(updated.title, "Edited");
  assert.deepEqual(updated.modules, saved.modules);
  assert.equal(updated.owner, undefined);

  const rich = outline();
  const blocks = [
    { type: "paragraph", text: "Test" },
    { type: "mcq", question: "First letter?", options: ["A", "B"], answer: 0 },
  ];
  rich.modules[0].lessons[0].content = blocks;
  const newer = await request(201, "POST", "", rich);
  assert.deepEqual(newer.modules[0].lessons[0].content, blocks);
  blocks[1].answer = 4;
  await request(400, "POST", "", rich);
  const first = await request(200, "GET", "?limit=1");
  assert.equal(first.items[0]._id, newer._id);
  assert.equal(first.items[0].modules, undefined);
  assert.equal(first.items[0].owner, undefined);
  const last = await request(200, "GET", "?limit=1&before=" + first.nextCursor);
  assert.equal(last.items[0].title, "Edited");
  assert.equal(last.nextCursor, null);
  await request(204, "DELETE", path);
  await request(404, "GET", path);
  assert.equal(
    await Lesson.countDocuments({ module: { $in: raw.modules } }),
    0,
  );
  assert.equal(await Module.countDocuments({ course: saved._id }), 0);
  assert.equal((await request(200, "GET", "")).items.length, 1);

  await t.test(
    "generate, retry, reuse stored content and prevent cross-user access",
    async (t) => {
      process.env.GEMINI_API_KEY = "fixture-key";
      const http = globalThis.fetch;
      const calls = [];
      const started = Promise.withResolvers();
      const finish = Promise.withResolvers();
      t.mock.method(globalThis, "fetch", async (url, options) => {
        if (String(url).startsWith("http://127.0.0.1:"))
          return http(url, options);
        calls.push({ url, options });
        if (calls.length === 1) return completion(syllabus);
        if (calls.length === 2) return completion({ content: [] });
        started.resolve();
        await finish.promise;
        return completion(lessonDetails);
      });
      const create = (status, topic, auth = alice) =>
        request(status, "POST", "", { topic }, auth, "generate-course");
      await create(401, "Accessibility", null);
      await create(400, "   ");
      const generated = await create(201, "Accessibility");
      assert.equal(calls.length, 1);
      const empty = generated.modules[0].lessons[0];
      assert.deepEqual(empty.content, []);
      assert.equal(empty.isEnriched, false);
      const open = (status, auth = alice) =>
        request(
          status,
          "POST",
          "",
          { lessonId: empty._id },
          auth,
          "generate-lesson",
        );
      await open(404, bob);
      assert.equal(calls.length, 1);
      await open(502);
      assert.equal((await Lesson.findById(empty._id)).isEnriched, false);
      const pending = open(200);
      await Promise.race([started.promise, pending]);
      try {
        await open(409);
      } finally {
        finish.resolve();
      }
      const enriched = await pending;
      assert.equal(enriched.isEnriched, true);
      assert.deepEqual(enriched.content, lessonDetails.content);
      assert.deepEqual((await open(200)).content, enriched.content);
      const restored = await request(200, "GET", "/" + generated._id);
      assert.equal(restored.modules[0].lessons[0].isEnriched, true);
      assert.equal(restored.modules[0].lessons[1].isEnriched, false);
      assert.equal(calls.length, 3);
      assert.equal(calls[0].options.headers["x-goog-api-key"], "fixture-key");
      assert.ok(!calls[0].url.includes("fixture-key"));
      const body = JSON.parse(calls[2].options.body);
      assert.equal(body.generationConfig.responseMimeType, "application/json");
      assert.equal(
        body.generationConfig.responseJsonSchema.properties.content.items.anyOf
          .length,
        5,
      );
      for (const title of [
        syllabus.title,
        syllabus.modules[0].title,
        empty.title,
      ])
        assert.ok(body.contents[0].parts[0].text.includes(title));
    },
  );
});
