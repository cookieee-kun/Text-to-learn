import type { GenerateCourseRequest } from "../types/course.types.js";
import type { GenerateLessonRequest } from "../types/lesson.types.js";
import type { AuthenticatedHandler } from "../types/http.types.js";
import {
  generateCourse,
  generateLesson,
} from "../services/generation.service.js";

export const createOutline: AuthenticatedHandler<
  object,
  GenerateCourseRequest
> = async (req, res) => {
  const course = await generateCourse(
    req.user!.sub,
    res.locals.validated.topic,
  );
  res.location(`/api/courses/${course._id}`).status(201).json(course);
};
export const enrichLesson: AuthenticatedHandler<
  object,
  GenerateLessonRequest
> = async (req, res) => {
  res.json(await generateLesson(req.user!.sub, res.locals.validated.lessonId));
};
