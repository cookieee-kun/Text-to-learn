import { z } from "zod";
import { courseId } from "./course.schema.js";
import { courseOutline } from "./outline.schema.js";
import { content } from "./blocks.schema.js";

export const courseRequest = z.strictObject({
  topic: z.string().trim().min(1).max(500),
});
export const lessonRequest = z.strictObject({ lessonId: courseId });

const title = courseOutline.shape.title;
const topics = z.array(z.string().trim().min(1).max(300)).min(1).max(8);
export const generatedOutline = courseOutline
  .pick({ title: true, description: true })
  .extend({
    tags: z.array(z.string().trim().min(1).max(80)).min(1).max(10),
    modules: z
      .array(
        z.strictObject({
          title,
          lessons: z.array(title).min(3).max(5),
        }),
      )
      .min(3)
      .max(6),
  });

export const generatedLesson = z
  .strictObject({
    title,
    objectives: topics,
    keyTopics: topics,
    suggestedReadings: topics,
    content: content.min(7),
  })
  .refine(({ content: blocks }) => {
    const start = blocks.findIndex((b) => b.type === "mcq");
    const count = blocks.length - start;
    return (
      start >= 0 &&
      count >= 4 &&
      count <= 5 &&
      blocks
        .slice(start)
        .every(
          (b) =>
            b.type === "mcq" &&
            b.explanation?.trim() &&
            new Set(b.options).size === b.options.length,
        ) &&
      blocks.some((b) => b.type === "heading") &&
      blocks.some((b) => b.type === "paragraph" && b.text.trim()) &&
      blocks.some((b) => b.type === "video") &&
      blocks.every(
        (b) =>
          b.type !== "video" ||
          (b.query && !b.url && !/(https?:\/\/|www\.)/i.test(b.query)),
      )
    );
  }, "Include headings, prose, a video query and 4–5 final MCQs with explanations");
export type GeneratedLesson = z.infer<typeof generatedLesson>;
