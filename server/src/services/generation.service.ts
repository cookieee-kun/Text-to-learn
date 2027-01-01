import {
  generateCoursePrompt,
  generateLessonPrompt,
} from "../utils/prompts.js";
import {
  generatedLesson,
  generatedOutline,
} from "../validators/generation.schema.js";
import { generateJson, GenerationError } from "./gemini.service.js";
import { coursesFor } from "./course.service.js";
import {
  claimLesson,
  completeLesson,
  lessonContext,
  releaseLesson,
} from "../dao/lesson.dao.js";

const usage = new Map<string, number>();
setInterval(() => usage.clear(), 60_000).unref();
function countRequest(owner: string) {
  const count = usage.get(owner) ?? 0;
  if (count >= 10)
    throw new GenerationError(
      429,
      "Please wait a minute before generating more content.",
    );
  usage.set(owner, count + 1);
}

export async function generateCourse(owner: string, topic: string) {
  countRequest(owner);
  const outline = await generateJson(
    generateCoursePrompt(topic),
    generatedOutline,
  );
  return coursesFor(owner).create({
    ...outline,
    modules: outline.modules.map((m) => ({
      title: m.title,
      lessons: m.lessons.map((title) => ({
        title,
        objectives: [],
        keyTopics: [],
        suggestedReadings: [],
      })),
    })),
  });
}
export async function generateLesson(owner: string, id: string) {
  const context = await lessonContext(owner, id);
  if (!context) throw new GenerationError(404, "Lesson not found.");
  const { course, module, lesson } = context;
  if (lesson.content.length) return lesson;
  const startedAt = new Date();
  if (!(await claimLesson(id, startedAt))) {
    const current = await lessonContext(owner, id);
    if (current?.lesson.content.length) return current.lesson;
    throw new GenerationError(
      409,
      "This lesson is being generated. Try again shortly.",
    );
  }
  try {
    countRequest(owner);
    const details = await generateJson(
      generateLessonPrompt(course, module, lesson.title),
      generatedLesson,
    );
    if (details.title !== lesson.title)
      throw new GenerationError(
        502,
        "Gemini returned a different lesson. Please retry.",
      );
    const saved = await completeLesson(id, startedAt, details);
    if (!saved)
      throw new GenerationError(409, "The lesson changed. Please reopen it.");
    return saved;
  } catch (error) {
    await releaseLesson(id, startedAt);
    throw error;
  }
}
