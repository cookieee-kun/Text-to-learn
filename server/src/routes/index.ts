import { Router, type RequestHandler } from "express";
import { currentUser, health, readiness } from "../controllers/system.controller.js";
import { courses } from "./course.routes.js";

export function apiRoutes(authenticate: RequestHandler) {
  const router = Router();
  router.get("/health", health);
  router.get("/ready", readiness);
  router.get("/me", authenticate, currentUser);
  router.use("/courses", authenticate, courses);
  return router;
}
