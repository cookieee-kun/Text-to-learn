import assert from "node:assert/strict";
import test from "node:test";
import { courseOutline, courseChanges } from "../src/validators/outline.schema.ts";
import { outline } from "./outline.fixture.mjs";

test("outline bounds apply to every module and lesson", () => {
  for (const fixture of [outline(), outline(6, 5)]) {
    assert.deepEqual(courseOutline.parse(fixture), fixture);
  }
  for (const fixture of [outline(2), outline(7), outline(3, 2), outline(3, 6)]) {
    assert.equal(courseOutline.safeParse(fixture).success, false);
  }
  for (const field of ["objectives", "keyTopics", "suggestedReadings"]) {
    const fixture = outline();
    fixture.modules[2].lessons[2][field] = ["  "];
    assert.equal(courseOutline.safeParse(fixture).success, false);
  }
});

test("changes are limited to nonempty course metadata", () => {
  for (const body of [{}, { owner: "other" }, { modules: [] }, { title: " " }]) {
    assert.equal(courseChanges.safeParse(body).success, false);
  }
  assert.deepEqual(courseChanges.parse({ title: " New " }), { title: "New" });
});

test("pagination defaults to 20 and rejects malformed cursors and limits", async () => {
  const { pagination } = await import("../src/validators/course.schema.ts");
  assert.deepEqual(pagination.parse({}), { limit: 20 });
  assert.equal(pagination.parse({ limit: "50" }).limit, 50);
  for (const input of [{ before: "invalid" }, { limit: "0" }, { limit: "-1" }, { owner: "other" }]) {
    assert.equal(pagination.safeParse(input).success, false);
  }
});
