// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Account } from "../src/Account";

const auth = vi.hoisted(() => ({
  isAuthenticated: false,
  loginWithRedirect: vi.fn().mockResolvedValue(undefined),
  logout: vi.fn().mockResolvedValue(undefined),
  getAccessTokenSilently: vi.fn().mockResolvedValue("test-token"),
  user: { sub: "auth0|123", name: "Alex" },
}));
vi.mock("@auth0/auth0-react", () => ({ useAuth0: () => auth }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  auth.isAuthenticated = false;
});

test("sign in starts the Auth0 redirect", () => {
  render(<Account />);
  fireEvent.click(screen.getByText("Sign in"));
  expect(auth.loginWithRedirect).toHaveBeenCalledOnce();
});

test("verifies the session with an access token and supports logout", async () => {
  auth.isAuthenticated = true;
  const request = vi
    .fn()
    .mockResolvedValue(Response.json({ sub: auth.user.sub }));
  vi.stubGlobal("fetch", request);
  render(<Account />);
  await screen.findByText("Signed in as Alex");
  expect(request).toHaveBeenCalledWith(
    "/api/me",
    expect.objectContaining({
      headers: { Authorization: "Bearer test-token" },
    }),
  );
  fireEvent.click(screen.getByText("Sign out"));
  expect(auth.logout).toHaveBeenCalledWith({
    logoutParams: { returnTo: window.location.origin },
  });
});

test("a rejected token shows an error", async () => {
  auth.isAuthenticated = true;
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 401 })),
  );
  render(<Account />);
  await screen.findByRole("alert");
  expect(screen.queryByText("Signed in as Alex")).toBeNull();
});

test("the guest view stays hidden during reload and a temporary API failure can be retried", async () => {
  auth.isAuthenticated = true;
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ sub: auth.user.sub })),
  );
  render(<Account>{(controls) => <div>Application{controls}</div>}</Account>);
  expect(screen.getByText("Checking your session…")).toBeTruthy();
  expect(screen.queryByText("Application")).toBeNull();
  fireEvent.click(await screen.findByText("Retry verification"));
  await screen.findByText("Signed in as Alex");
  expect(screen.queryByText("Sign in")).toBeNull();
});
