# Text-to-Learn

An AI course generator in development. Milestone 1 provides a React shell and an Express health endpoint. See [the implementation plan](ROADMAP.md) for subsequent milestones.

## Local development

Use Node 24 (see .nvmrc) and npm. Run from the project root.

```sh
npm ci
npm run dev
```

Open http://localhost:5173 and check http://localhost:5173/api/health for `{"status":"ok"}`. Vite proxies /api to Express on port 3000. To change the port, copy server/.env.example to server/.env, edit PORT and restart both processes. No credentials or database are needed yet. Keep secrets in server/.env and out of VITE_ variables.

- `npm run typecheck` checks both workspaces.
- `npm test` runs the API HTTP test on an ephemeral loopback port.
- `npm run build` produces client/dist and server/dist.
- `npm start -w server` runs the compiled API using the process environment.

The client has Tailwind and shadcn/ui configuration. Add components as screens need them. The Express app is separate from its listener so tests control the port and lifecycle.
