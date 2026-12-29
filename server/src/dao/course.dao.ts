import { Types } from "mongoose";
import { Course } from "../models/course.model.js";
import { Module } from "../models/module.model.js";
import { Lesson } from "../models/lesson.model.js";
import type {
  CourseChanges,
  CourseOutline,
} from "../validators/outline.schema.js";

const syllabus = {
  path: "modules",
  select: "title lessons",
  populate: {
    path: "lessons",
    select: "title objectives keyTopics suggestedReadings content isEnriched",
  },
};

async function removeChildren(ids: Types.ObjectId[]) {
  await Lesson.deleteMany({ module: { $in: ids } });
  await Module.deleteMany({ _id: { $in: ids } });
}

export function courseRepository(creator: string) {
  if (!creator) throw new Error("Course access requires a creator");
  const owned = (id: string) => ({ _id: id, creator });
  const find = (id: string) =>
    Course.findOne(owned(id)).populate(syllabus).lean().exec();

  return {
    find,
    async create({ modules: outline, ...metadata }: CourseOutline) {
      const course = new Course({ ...metadata, creator });
      const sections = outline.map(
        ({ title }) => new Module({ title, course: course._id }),
      );
      const lessons = outline.flatMap((section, i) =>
        section.lessons.map((input) => {
          const parent = sections[i]!;
          const lesson = new Lesson({ ...input, module: parent._id });
          parent.lessons.push(lesson._id);
          return lesson;
        }),
      );
      const ids = sections.map((section) => section._id);
      course.modules.push(...ids);
      // Standalone MongoDB has no transactions. Publish the course only after its children exist.
      try {
        await Module.insertMany(sections);
        await Lesson.insertMany(lessons);
        await course.save();
      } catch (error) {
        if (!(await Course.exists({ _id: course._id })))
          await removeChildren(ids);
        throw error;
      }
      const doc = await course.populate(syllabus);
      const { _id, title, description, tags, modules, createdAt, updatedAt } =
        doc;
      return { _id, title, description, tags, modules, createdAt, updatedAt };
    },
    summaries(before: string | undefined, count: number) {
      return Course.find({ creator, ...(before && { _id: { $lt: before } }) })
        .select("title description tags createdAt updatedAt")
        .sort({ _id: -1 })
        .limit(count)
        .lean()
        .exec();
    },
    update(id: string, changes: CourseChanges) {
      return Course.findOneAndUpdate(
        owned(id),
        { $set: changes },
        { returnDocument: "after", runValidators: true },
      )
        .populate(syllabus)
        .lean()
        .exec();
    },
    async remove(id: string) {
      const course = await Course.findOneAndDelete(owned(id)).lean();
      if (!course) return false;
      await removeChildren(course.modules);
      return true;
    },
    async forLesson(id: string) {
      const lesson = await Lesson.findById(id).select("module").lean();
      if (!lesson) return null;
      const parent = await Module.findOne({ _id: lesson.module, lessons: id })
        .select("course")
        .lean();
      if (!parent) return null;
      return Course.findOne({
        _id: parent.course,
        creator,
        modules: parent._id,
      })
        .populate(syllabus)
        .lean();
    },
  };
}
