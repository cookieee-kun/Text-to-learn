import express from "express";
import * as controller from "../controllers/course.controller.js";
import { handleError } from "../middlewares/courseError.middleware.js";
import { courseId } from "../validators/course.schema.js";

export const courses = express.Router();

courses.use((_req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  next();
});
courses.use(express.json({ limit: "512kb" }));

courses.param("id", (_req, res, next, value) => {
  if (!courseId.safeParse(value).success) {
    return res.status(400).json({ error: "Invalid course ID" });
  }
  next();
});

courses.route("/").get(controller.list).post(controller.create);
courses.route("/:id").get(controller.read).patch(controller.update).delete(controller.remove);
courses.use(handleError);
