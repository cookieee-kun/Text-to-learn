import { LoadingSpinner } from "./components/LoadingSpinner";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useMemo, useState } from "react";

import type { ReactNode } from "react";
import { SessionContext } from "./context/SessionContext";
import { Button } from "./components/ui/button";

export function Account({
  children,
}: { children?: (controls: ReactNode) => ReactNode } = {}) {
  const {
    isLoading,
    isAuthenticated,
    error,
    loginWithRedirect,
    logout,
    getAccessTokenSilently,
    user,
  } = useAuth0();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [subject, setSubject] = useState<string>();

  useEffect(() => {
    if (isLoading || !isAuthenticated) {
      setSubject(undefined);
      return;
    }
    setFailed(false);
    const controller = new AbortController();
    async function verify() {
      const token = await getAccessTokenSilently();
      if (controller.signal.aborted) return;
      if (!token) throw new Error("Missing access token");
      const response = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (
        !response.ok ||
        !user?.sub ||
        (await response.json()).sub !== user.sub
      ) {
        throw new Error("Session verification failed");
      }
      if (!controller.signal.aborted) setSubject(user.sub);
    }
    verify().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [isLoading, isAuthenticated, getAccessTokenSilently, user?.sub, attempt]);

  const name = user?.name || user?.email || "learner";
  const verified =
    isAuthenticated && subject && subject === user?.sub && !failed && !error;
  const session = useMemo(
    () =>
      verified
        ? {
            subject,
            name,
            token: async () => {
              const token = await getAccessTokenSilently();
              if (!token) throw new Error("Missing access token");
              return token;
            },
          }
        : null,
    [verified, subject, name, getAccessTokenSilently],
  );
  if (isLoading || (isAuthenticated && !verified && !failed && !error)) {
    return <LoadingSpinner message="Checking your session…" />;
  }
  const controls = (
    <div className="grid gap-2 text-sm">
      {(failed || error) && (
        <p role="alert">We couldn’t verify your session.</p>
      )}
      {isAuthenticated ? (
        <>
          {failed && !error && (
            <Button onClick={() => setAttempt((n) => n + 1)}>
              Retry verification
            </Button>
          )}
          {!failed && !error && (
            <p className="break-words" role="status">
              {verified ? `Signed in as ${name}` : "Verifying access…"}
            </p>
          )}
          <Button
            variant="ghost"
            onClick={() =>
              logout({
                logoutParams: { returnTo: window.location.origin },
              }).catch(() => setFailed(true))
            }
          >
            Sign out
          </Button>
        </>
      ) : (
        <Button
          onClick={() =>
            loginWithRedirect({
              appState: { returnTo: window.location.pathname },
            }).catch(() => setFailed(true))
          }
        >
          Sign in
        </Button>
      )}
    </div>
  );
  if (isAuthenticated && !verified) {
    return (
      <main className="grid min-h-dvh place-items-center">{controls}</main>
    );
  }
  return (
    <SessionContext.Provider value={session}>
      {children ? children(controls) : controls}
    </SessionContext.Provider>
  );
}
