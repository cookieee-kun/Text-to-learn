# Text-to-Learn

An AI course generator in development. See [the implementation plan](ROADMAP.md) for milestone scope.

## Local development

Use Node 24 (.nvmrc), npm and Docker Compose v2. Start Docker Desktop and run from the project root.

```sh
npm ci
docker compose up -d --wait
npm run dev
```

Open http://localhost:5173. Vite proxies /api to Express on port 3000. Copy server/.env.example to server/.env for overrides. Restart both processes after config changes. Keep secrets out of VITE_ variables. The compiled API takes configuration from the process environment.

MongoDB listens on loopback port 27018 without authentication for local development only. Use an authenticated deployment and set MONGODB_URI in production. The API requires MongoDB at startup. GET /api/health checks process liveness. GET /api/ready pings MongoDB and returns 503 during outages. Use docker compose down to stop MongoDB while retaining the named volume.

## Verification

- `npm run typecheck` checks both workspaces.
- `npm test` runs React and isolated API tests.
- `npm run build` produces client/dist and server/dist.
- `npm start -w server` runs the compiled API.
- `npm run test:db` temporarily stops and restarts this project's local MongoDB container. Run with Compose up and port 31987 free. It checks outage handling, recovery, persistence in text_to_learn_test and graceful shutdown.

## Auth0

Local tests require no tenant. The React tests mock the Auth0 SDK and the API tests sign tokens with temporary keys. Without Auth0 configuration the local UI shows a setup message and GET /api/me returns 503. The production API requires both Auth0 values when NODE_ENV=production.

For a live login, register a Single Page Application and a custom API with RS256 in the same tenant. Use http://localhost:5173 for Allowed Callback URLs, Allowed Logout URLs and Allowed Web Origins. Use a distinct API identifier as the audience.

| Value | client/.env | server/.env |
| --- | --- | --- |
| Tenant hostname without scheme or slash | VITE_AUTH0_DOMAIN | AUTH0_DOMAIN |
| SPA client ID | VITE_AUTH0_CLIENT_ID | Leave out |
| API identifier | VITE_AUTH0_AUDIENCE | AUTH0_AUDIENCE |

Copy the example files if needed. Set only public values on the client. No client secret is needed. Restart the dev servers, sign in, check that /api/me returns 200 with your subject, then sign out. The API uses the tenant's published keys to verify the access token. An absent or invalid token returns 401 when configured.

See [Auth0 React setup](https://auth0.com/docs/quickstart/spa/react) and [API setup](https://auth0.com/docs/quickstart/backend/nodejs).
