import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useState } from "react";

const button = "rounded-lg bg-teal-800 px-5 py-2 font-medium text-white hover:bg-teal-900";

export function Account() {
  const { isLoading, isAuthenticated, error, loginWithRedirect, logout, getAccessTokenSilently, user } = useAuth0();
  const [failed, setFailed] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    async function verify() {
      const token = await getAccessTokenSilently();
      if (controller.signal.aborted) return;
      const response = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (!response.ok || !user?.sub || (await response.json()).sub !== user.sub) {
        throw new Error("Session verification failed");
      }
      if (!controller.signal.aborted) setVerified(true);
    }
    verify().catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => controller.abort();
  }, [isAuthenticated, getAccessTokenSilently, user?.sub]);

  if (isLoading) return <p role="status">Checking your session…</p>;
  return (
    <div className="space-y-4">
      {(failed || error) && <p role="alert">We couldn’t verify your session. Try signing in again.</p>}
      {isAuthenticated ? (
        <>
          {!failed && !error && <p role="status">{verified ? `Signed in as ${user?.name || user?.email || "learner"}` : "Verifying access…"}</p>}
          <button className={button} onClick={() => logout({ logoutParams: { returnTo: window.location.origin } }).catch(() => setFailed(true))}>Sign out</button>
        </>
      ) : (
        <button className={button} onClick={() => loginWithRedirect().catch(() => setFailed(true))}>Sign in</button>
      )}
    </div>
  );
}
