import { Auth0Provider } from "@auth0/auth0-react";
import { Account } from "./Account";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const { VITE_AUTH0_DOMAIN: domain, VITE_AUTH0_CLIENT_ID: clientId, VITE_AUTH0_AUDIENCE: audience } = import.meta.env;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <main className="grid min-h-dvh place-items-center bg-stone-50 px-6 text-center">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-teal-900">Text-to-Learn</h1>
        <p className="mt-3 text-stone-600">AI-powered course generator</p>
        <div className="mt-6">
          {domain && clientId && audience ? (
            <Auth0Provider domain={domain} clientId={clientId}
              authorizationParams={{ audience, redirect_uri: window.location.origin }}>
              <Account />
            </Auth0Provider>
          ) : <p role="status">Sign-in requires Auth0 configuration.</p>}
        </div>
      </div>
    </main>
  </StrictMode>,
);
