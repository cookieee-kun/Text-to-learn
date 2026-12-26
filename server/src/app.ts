import express from "express";
import { requireUser } from "./middlewares/auth.middleware.js";
import { apiRoutes } from "./routes/index.js";

export function createApp(authenticate = requireUser()) {
  const app = express();
  app.disable("x-powered-by");
  app.use("/api", apiRoutes(authenticate));
  return app;
}
