// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { SessionContext } from "../src/context/SessionContext";
import { VideoBlock } from "../src/components/blocks/VideoBlock";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const session = { subject: "user", name: "Test", token: async () => "test" };
const video = (query: string) => (
  <SessionContext.Provider value={session}>
    <VideoBlock query={query} />
  </SessionContext.Provider>
);

test("loads an authenticated embed on click and clears it between lessons", async () => {
  const request = vi.fn().mockResolvedValue(Response.json({ videoId: "abc_123-xyz" }));
  vi.stubGlobal("fetch", request);
  const { rerender } = render(video("C++"));
  expect(request).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button"));
  const frame = await screen.findByTitle("Video lesson: C++");
  expect(frame.getAttribute("src")).toBe("https://www.youtube-nocookie.com/embed/abc_123-xyz");
  expect(request).toHaveBeenCalledWith("/api/youtube?query=C%2B%2B",
    expect.objectContaining({ headers: { Authorization: "Bearer test" } }));
  rerender(video("Algorithms"));
  expect(screen.queryByTitle(/Video lesson/)).toBeNull();
});

test("keeps the search fallback for empty results and failed retries", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ videoId: null }))
    .mockResolvedValueOnce(new Response(null, { status: 502 })));
  render(video("C++"));
  fireEvent.click(screen.getByRole("button"));
  await screen.findByText(/No embeddable/);
  fireEvent.click(screen.getByText("Try again"));
  await screen.findByText(/Video unavailable/);
  expect(screen.getByRole("link").getAttribute("href")).toContain("C%2B%2B");
});
