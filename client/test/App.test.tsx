// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { App } from "../src/App";
import { SessionContext, type Session } from "../src/context/SessionContext";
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
      Response.json({ items: [samples[1]], nextCursor: null }),
    )
    .mockResolvedValueOnce(Response.json(samples[1]));
  vi.stubGlobal("fetch", request);
  start("/courses", session);
  fireEvent.click(await screen.findByText("Python fundamentals"));
  await screen.findByText("First programs");
  expect(request.mock.calls[1]?.[0]).toBe("/api/courses/python");
});
