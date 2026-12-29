import { content } from "./blocks.schema.js";
import { z } from "zod";

const title = z.string().trim().min(1).max(160);
const items = z.array(z.string().trim().min(1).max(300)).min(1).max(8);

const lesson = z.strictObject({
  content: content.optional(),
  title,
  objectives: items,
  keyTopics: items,
  suggestedReadings: items,
});

const moduleOutline = z.strictObject({
  title,
  lessons: z.array(lesson).min(3).max(5),
});

export const courseOutline = z.strictObject({
  title,
  description: z.string().trim().min(1).max(2000),
  tags: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
  modules: z.array(moduleOutline).min(3).max(6),
});

export const courseChanges = courseOutline
  .pick({ title: true, description: true })
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "Provide a title or description",
  );

export type CourseOutline = z.infer<typeof courseOutline>;
export type CourseChanges = z.infer<typeof courseChanges>;
