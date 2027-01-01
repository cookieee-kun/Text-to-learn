import type { AuthenticatedHandler } from "../types/http.js";
import {
  generateCourse,
  generateLesson,
} from "../services/generation.service.js";

export const createOutline: AuthenticatedHandler<
  object,
  { topic: string }
> = async (req, res) => {
  const course = await generateCourse(
    req.user!.sub,
    res.locals.validated.topic,
  );
  res.location(`/api/courses/${course._id}`).status(201).json(course);
};
export const enrichLesson: AuthenticatedHandler<
  object,
  { lessonId: string }
> = async (req, res) => {
  res.json(await generateLesson(req.user!.sub, res.locals.validated.lessonId));
};
