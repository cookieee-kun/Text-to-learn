import type { z } from "zod";
import type {
  generatedLesson,
  lessonRequest,
} from "../validators/generation.schema.js";

export type GeneratedLesson = z.infer<typeof generatedLesson>;
export type GenerateLessonRequest = z.infer<typeof lessonRequest>;
