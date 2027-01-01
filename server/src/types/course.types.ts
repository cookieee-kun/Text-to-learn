import type { z } from "zod";
import type {
  courseChanges,
  courseOutline,
} from "../validators/outline.schema.js";
import type { courseRequest } from "../validators/generation.schema.js";

export type CourseOutline = z.infer<typeof courseOutline>;
export type CourseChanges = z.infer<typeof courseChanges>;
export type GenerateCourseRequest = z.infer<typeof courseRequest>;
