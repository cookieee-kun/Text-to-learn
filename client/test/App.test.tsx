// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { AppRoutes as App } from "../src/routes";
import type { Session } from "../src/types/auth.types";
import { SessionContext } from "../src/context/SessionContext";
import { samples } from "../src/data/samples";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key),
    setItem: (key: string, value: string) => values.set(key, value),
  });
});
const session: Session = {
  name: "Alex",
  subject: "alex",
  token: async () => "test",
};
function start(path = "/", user: Session | null = null) {
  vi.stubGlobal("scrollTo", vi.fn());
  HTMLDialogElement.prototype.close = vi.fn();
  render(
    <MemoryRouter initialEntries={[path]}>
      <SessionContext.Provider value={user}>
        <App account={null} />
      </SessionContext.Provider>
    </MemoryRouter>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
test("search has an empty state and bookmarks survive remount", () => {
  start();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "missing topic" },
  });
  fireEvent.click(screen.getByText("Clear search"));
  fireEvent.click(screen.getByLabelText("Bookmark Python fundamentals"));
  cleanup();
  start("/bookmarks");
  expect(screen.getByText("Python fundamentals")).toBeTruthy();
  expect(screen.queryByText("Visual design basics")).toBeNull();
});
test("direct lesson link supports previous and next", () => {
  start("/explore/astronomy/1-2");
  fireEvent.click(screen.getByText("Previous"));
  expect(screen.getByText("The celestial sphere")).toBeTruthy();
  fireEvent.click(screen.getByText("Next lesson"));
  expect(screen.getByText("Reading a star chart")).toBeTruthy();
});
test("private library requires a verified session", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  start("/courses");
  expect(screen.getByText(/Sign in to view/)).toBeTruthy();
  expect(request).not.toHaveBeenCalled();
});
test("library retries failures and handles empty results", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }));
  vi.stubGlobal("fetch", request);
  start("/courses", session);
  expect(screen.getByText("Loading courses…")).toBeTruthy();
  fireEvent.click(await screen.findByText("Try again"));
  await screen.findByText(/Your library is empty/);
  expect(request).toHaveBeenCalledWith(
    "/api/courses",
    expect.objectContaining({ headers: { Authorization: "Bearer test" } }),
  );
});
test("library opens an authenticated syllabus", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        items: [{ ...samples[1], _id: "private" }],
        nextCursor: null,
      }),
    )
    .mockResolvedValueOnce(Response.json({ ...samples[1], _id: "private" }));
  vi.stubGlobal("fetch", request);
  start("/courses", session);
  fireEvent.click(await screen.findByText("Python fundamentals"));
  await screen.findByText("First programs");
  expect(request.mock.calls[1]?.[0]).toBe("/api/courses/private");
});

test("indexed route crosses modules and handles invalid lesson indices", () => {
  start("/courses/python/module/0/lesson/2");
  fireEvent.click(screen.getByText("Next lesson"));
  expect(screen.getByText("Decisions")).toBeTruthy();
  cleanup();
  start("/courses/python/module/0/lesson/99");
  expect(screen.getByText("Lesson unavailable.")).toBeTruthy();
});
test("personal lesson deep links resolve through the protected lesson endpoint", async () => {
  const request = vi.fn().mockResolvedValue(Response.json(samples[1]));
  vi.stubGlobal("fetch", request);
  start("/lesson/1-1", session);
  await screen.findByText("Give a value a name");
  expect(request.mock.calls[0]?.[0]).toBe("/api/courses/lesson/1-1");
});
test("sample page saves sample content without supplying an owner", async () => {
  const saved = { ...samples[1], _id: "saved" };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }))
    .mockResolvedValueOnce(Response.json(saved))
    .mockResolvedValueOnce(Response.json(saved));
  vi.stubGlobal("fetch", request);
  start("/", session);
  await screen.findByText(/Your library is empty/);
  fireEvent.click(screen.getByText("Python fundamentals"));
  fireEvent.click(screen.getByText("Save sample"));
  await screen.findByText("Course syllabus");
  expect(request.mock.calls[1]?.[0]).toBe("/api/save-course");
  const payload = JSON.parse(request.mock.calls[1]?.[1].body);
  expect(payload.creator).toBeUndefined();
  expect(payload.modules[0].lessons[0].content).toEqual(
    saved.modules?.[0]?.lessons[0]?.content,
  );
});

test("a free-form topic saves an outline before the first lesson request, then retries failures", async () => {
  const source = samples[1]!;
  const outline = {
    ...source,
    _id: "generated",
    title: "Python for data analysis",
    modules: source.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => ({ ...l, content: [], isEnriched: false })),
    })),
  };
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }))
    .mockResolvedValueOnce(Response.json(outline))
    .mockResolvedValueOnce(Response.json(outline))
    .mockResolvedValueOnce(Response.json(outline))
    .mockResolvedValueOnce(
      Response.json({ error: "Please retry." }, { status: 502 }),
    )
    .mockResolvedValueOnce(Response.json(source.modules[0]!.lessons[0]));
  vi.stubGlobal("fetch", request);
  start("/", session);
  await screen.findByText(/Your library is empty/);
  fireEvent.change(screen.getByLabelText("What would you like to learn?"), {
    target: { value: "  Python for data analysis " },
  });
  fireEvent.click(screen.getByText("Generate course"));
  await screen.findByText("First lesson");
  expect(request.mock.calls[1]?.[0]).toBe("/api/generate-course");
  expect(JSON.parse(request.mock.calls[1]?.[1].body)).toEqual({
    topic: outline.title,
  });
  expect(request).toHaveBeenCalledTimes(3);
  fireEvent.click(screen.getByText("First lesson"));
  await screen.findByText("Please retry.");
  expect(request.mock.calls[4]?.[0]).toBe("/api/generate-lesson");
  expect(JSON.parse(request.mock.calls[4]?.[1].body)).toEqual({
    lessonId: "1-1",
  });
  fireEvent.click(screen.getByText("Try again"));
  await screen.findByText("Give a value a name");
  expect(request).toHaveBeenCalledTimes(6);
});
test("missing Gemini configuration leaves topic available for retry", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ items: [], nextCursor: null }))
    .mockResolvedValueOnce(
      Response.json(
        { error: "Gemini is not configured on the server." },
        { status: 503 },
      ),
    );
  vi.stubGlobal("fetch", request);
  start("/", session);
  await screen.findByText(/Your library is empty/);
  fireEvent.change(screen.getByLabelText("What would you like to learn?"), {
    target: { value: "Optics" },
  });
  fireEvent.click(screen.getByText("Generate course"));
  await screen.findByText(/Gemini is not configured/);
  expect(screen.getByDisplayValue("Optics")).toBeTruthy();
});

test("dark mode persists across navigation and can be switched back", () => {
  start();
  const toggle = () => screen.getByRole("button", { name: "Dark mode" });
  try {
    fireEvent.click(toggle());
    expect(localStorage.getItem("ttl:theme")).toBe("dark");
    fireEvent.click(screen.getByText("View syllabus"));
    expect(toggle().getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(toggle());
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("ttl:theme")).toBe("light");
  } finally {
    delete document.documentElement.dataset.theme;
  }
});
