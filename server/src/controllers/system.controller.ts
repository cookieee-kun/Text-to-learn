import type { RequestHandler } from "express";
import { databaseReady } from "../config/database.js";
import type { AuthenticatedHandler } from "../types/http.js";

export const health: RequestHandler = (_req, res) => {
  res.json({ status: "ok" });
};

export const readiness: RequestHandler = async (_req, res) => {
  const ready = await databaseReady();
  res.status(ready ? 200 : 503).json({ status: ready ? "ready" : "unavailable" });
};

export const currentUser: AuthenticatedHandler = (_req, res) => {
  res.set("Cache-Control", "no-store").json({ sub: res.locals.subject });
};
