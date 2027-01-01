import test from "node:test";
import assert from "node:assert/strict";
import {
  generatedLesson,
  generatedOutline,
} from "../src/validators/generation.schema.ts";
import { generateJson } from "../src/services/gemini.service.ts";
import { lessonDetails, syllabus, completion } from "./generation.fixture.mjs";

test("outline generation accepts titles only and rejects wrong module counts", () => {
  assert.deepEqual(generatedOutline.parse(syllabus), syllabus);
  assert.equal(
    generatedOutline.safeParse({
      ...syllabus,
      modules: syllabus.modules.slice(1),
    }).success,
    false,
  );
  const copy = structuredClone(syllabus);
  copy.modules[0].lessons[0] = lessonDetails;
  assert.equal(generatedOutline.safeParse(copy).success, false);
});
test("lessons require query-based video and four or five final explained questions", () => {
  const blocks = lessonDetails.content;
  assert.deepEqual(generatedLesson.parse(lessonDetails), lessonDetails);
  for (const change of [
    (b) => b.pop(),
    (b) => b.push(b[3], b[4]),
    (b) => b.push(b[1]),
    (b) => delete b[4].explanation,
    (b) => (b[3].answer = 4),
    (b) => (b[2].query = "https://example.org"),
    (b) => b.splice(2, 1),
  ]) {
    const content = structuredClone(blocks);
    change(content);
    assert.equal(
      generatedLesson.safeParse({ ...lessonDetails, content }).success,
      false,
    );
  }
});
test("unconfigured, malformed, blocked and rate-limited generations fail safely", async (t) => {
  delete process.env.GEMINI_API_KEY;
  await assert.rejects(generateJson("topic", generatedOutline), {
    status: 503,
  });
  process.env.GEMINI_API_KEY = "fixture-key";
  const results = [
    completion({}),
    Response.json({ candidates: [{ finishReason: "SAFETY" }] }),
    new Response("provider detail", { status: 429 }),
    completion(syllabus),
  ];
  t.mock.method(globalThis, "fetch", async () => results.shift());
  for (const status of [502, 502, 429])
    await assert.rejects(generateJson("topic", generatedOutline), { status });
  assert.deepEqual(await generateJson("topic", generatedOutline), syllabus);
});
