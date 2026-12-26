import express from "express";
import { requireUser } from "./auth.js";
import { databaseReady } from "./database.js";

export function createApp(authenticate = requireUser()) {
  const app = express();
  app.disable("x-powered-by");

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/api/ready", async (_request, response) => {
    const ready = await databaseReady();
    response.status(ready ? 200 : 503).json({ status: ready ? "ready" : "unavailable" });
  });

  app.get("/api/me", authenticate, (_request, response) => {
    response.set("Cache-Control", "no-store").json({ sub: response.locals.subject });
  });
  return app;
}
