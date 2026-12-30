import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ErrorMessage } from "../components/ErrorMessage";

export function AuthPage({ signup = false }: { signup?: boolean }) {
  const { loginWithRedirect, isAuthenticated, isLoading, error } = useAuth0();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);
  const configured =
    import.meta.env.VITE_AUTH0_CLIENT_ID &&
    import.meta.env.VITE_AUTH0_DOMAIN &&
    import.meta.env.VITE_AUTH0_AUDIENCE;
  useEffect(() => {
    if (!configured || isAuthenticated || isLoading || error || started.current)
      return;
    started.current = true;
    loginWithRedirect({
      authorizationParams: { screen_hint: signup ? "signup" : "login" },
      appState: { returnTo: "/" },
    }).catch(() => setFailed(true));
  }, [
    configured,
    isAuthenticated,
    isLoading,
    error,
    loginWithRedirect,
    signup,
  ]);
  if (!configured || failed || error)
    return (
      <ErrorMessage message="Sign-in unavailable. Check the Auth0 configuration." />
    );
  return isAuthenticated ? (
    <Navigate to="/" replace />
  ) : (
    <LoadingSpinner message="Opening Auth0…" />
  );
}
