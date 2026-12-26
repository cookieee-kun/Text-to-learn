import { Course } from "../models/course.model.js";
import type { CourseChanges, CourseOutline } from "../validators/outline.schema.js";

// Scope every query to the verified subject, including writes.
export function courseRepository(owner: string) {
  if (!owner) throw new Error("Course access requires an owner");
  const owned = (id: string) => ({ _id: id, owner });

  return {
    async create(outline: CourseOutline) {
      const course = await Course.create({ ...outline, owner });
      // Mongoose select:false only affects reads, not newly created documents.
      const { _id, title, description, modules, createdAt, updatedAt } = course;
      return { _id, title, description, modules, createdAt, updatedAt };
    },

    summaries(before: string | undefined, count: number) {
      return Course.find({ owner, ...(before && { _id: { $lt: before } }) })
        .select("title description createdAt updatedAt")
        .sort({ _id: -1 })
        .limit(count)
        .lean()
        .exec();
    },

    find(id: string) {
      return Course.findOne(owned(id)).lean().exec();
    },

    update(id: string, changes: CourseChanges) {
      return Course.findOneAndUpdate(owned(id), { $set: changes }, {
        returnDocument: "after",
        runValidators: true,
      }).lean().exec();
    },

    async remove(id: string) {
      const result = await Course.deleteOne(owned(id));
      return result.deletedCount === 1;
    },
  };
}
