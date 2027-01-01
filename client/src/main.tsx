import { createAuthCache } from "./utils/authCache";
import { Auth0Provider } from "@auth0/auth0-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, useNavigate } from "react-router-dom";
import { Account } from "./Account";
import { AppRoutes as App } from "./routes";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "./index.css";

const {
  VITE_AUTH0_DOMAIN: domain,
  VITE_AUTH0_CLIENT_ID: clientId,
  VITE_AUTH0_AUDIENCE: audience,
} = import.meta.env;
const cache =
  domain && clientId ? createAuthCache(domain, clientId) : undefined;

function Root() {
  const navigate = useNavigate();
  if (!domain || !clientId || !audience) {
    return (
      <App
        account={<p role="status">Sign-in requires Auth0 configuration.</p>}
      />
    );
  }
  return (
    <Auth0Provider
      cache={cache}
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        audience,
        scope: "openid profile email",
        redirect_uri: window.location.origin,
      }}
      onRedirectCallback={(state) => {
        const path = state?.returnTo;
        const localPath =
          typeof path === "string" &&
          /^\/(course|courses|lesson|explore|bookmarks)(\/|$)/.test(path);
        navigate(localPath ? path : "/", { replace: true });
      }}
    >
      <Account>{(controls) => <App account={controls} />}</Account>
    </Auth0Provider>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </StrictMode>,
);
