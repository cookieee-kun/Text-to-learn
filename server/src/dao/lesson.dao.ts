import { Course } from "../models/course.model.js";
import { Module } from "../models/module.model.js";
import { Lesson } from "../models/lesson.model.js";
import type { GeneratedLesson } from "../validators/generation.schema.js";

export async function lessonContext(creator: string, id: string) {
  const lesson = await Lesson.findById(id).lean();
  if (!lesson) return null;
  const parent = await Module.findOne({ _id: lesson.module, lessons: id })
    .select("course title")
    .lean();
  if (!parent) return null;
  const course = await Course.findOne({
    _id: parent.course,
    creator,
    modules: parent._id,
  })
    .select("title")
    .lean();
  return course ? { course: course.title, module: parent.title, lesson } : null;
}

// A crashed process must not leave a lesson permanently locked.
export async function claimLesson(id: string, startedAt: Date) {
  const result = await Lesson.updateOne(
    {
      _id: id,
      "content.0": { $exists: false },
      $or: [
        { generationStartedAt: { $exists: false } },
        { generationStartedAt: { $lt: new Date(startedAt.getTime() - 90000) } },
      ],
    },
    { $set: { generationStartedAt: startedAt } },
  );
  return result.modifiedCount === 1;
}
export function releaseLesson(id: string, startedAt: Date) {
  return Lesson.updateOne(
    { _id: id, generationStartedAt: startedAt },
    { $unset: { generationStartedAt: 1 } },
  );
}
export function completeLesson(
  id: string,
  startedAt: Date,
  details: GeneratedLesson,
) {
  return Lesson.findOneAndUpdate(
    { _id: id, generationStartedAt: startedAt },
    {
      $set: { ...details, isEnriched: true },
      $unset: { generationStartedAt: 1 },
    },
    { returnDocument: "after", runValidators: true },
  ).lean();
}
