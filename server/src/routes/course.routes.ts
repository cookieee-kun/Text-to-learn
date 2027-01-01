import {
  createOutline,
  enrichLesson,
} from "../controllers/generation.controller.js";
import {
  courseRequest,
  lessonRequest,
} from "../validators/generation.schema.js";
import express from "express";
import * as controller from "../controllers/course.controller.js";
import { handleError } from "../middlewares/courseError.middleware.js";
import { validate } from "../middlewares/validation.middleware.js";
import { courseOutline, courseChanges } from "../validators/outline.schema.js";
import { courseId, pagination } from "../validators/course.schema.js";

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

courses.get(
  ["/courses", "/user-courses"],
  validate(pagination, "query"),
  controller.list,
);
courses.post(
  ["/courses", "/save-course"],
  validate(courseOutline),
  controller.create,
);
courses.get("/courses/lesson/:id", controller.forLesson);
courses
  .route("/courses/:id")
  .get(controller.read)
  .patch(validate(courseChanges), controller.update)
  .delete(controller.remove);
courses.post("/generate-course", validate(courseRequest), createOutline);
courses.post("/generate-lesson", validate(lessonRequest), enrichLesson);
courses.use(handleError);
