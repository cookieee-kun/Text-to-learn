import { cursorPage } from "../utils/pagination.js";
import { courseRepository } from "../dao/course.dao.js";
import type { PaginationQuery } from "../types/pagination.types.js";

export function coursesFor(owner: string) {
  const repository = courseRepository(owner);

  return {
    create: repository.create,
    find: repository.find,
    forLesson: repository.forLesson,
    update: repository.update,
    remove: repository.remove,

    async list({ before, limit }: PaginationQuery) {
      // An extra summary distinguishes the final page without a count query.
      const rows = await repository.summaries(before, limit + 1);
      return cursorPage(rows, limit);
    },
  };
}
