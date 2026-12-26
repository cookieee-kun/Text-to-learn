import { z } from "zod";

export const courseId = z.string().regex(/^[0-9a-f]{24}$/i);

export const pagination = z.strictObject({
  before: courseId.optional(),
  limit: z.string().regex(/^([1-9]|[1-4][0-9]|50)$/).default("20").transform(Number),
});

export type CoursePage = z.infer<typeof pagination>;
