// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import { createAuthCache } from "../src/utils/authCache";

test("same-tab reload retains Auth0 entries, isolates clients and supports logout", async () => {
  const storage: Record<string, unknown> = {};
  Object.defineProperties(storage, {
    setItem: {
      value: (k: string, v: string) => {
        storage[k] = v;
      },
    },
    getItem: { value: (k: string) => storage[k] ?? null },
    removeItem: {
      value: (k: string) => {
        delete storage[k];
      },
    },
  });
  vi.stubGlobal("sessionStorage", storage);
  try {
    const cache = createAuthCache("tenant.example", "client");
    await cache.set("session", { value: "example" });
    const reloaded = createAuthCache("tenant.example", "client");
    expect(await reloaded.get("session")).toEqual({ value: "example" });
    expect(
      await createAuthCache("tenant.example", "other").get("session"),
    ).toBeUndefined();
    expect(await reloaded.allKeys?.()).toEqual(["session"]);
    await reloaded.remove("session");
    expect(await cache.get("session")).toBeUndefined();
  } finally {
    vi.unstubAllGlobals();
  }
});
