// Compile-time only. The web bundle never imports the server or its validators.
import type {
  GenerateCourseRequest,
  GenerateLessonRequest,
} from "../src/types/api.types";
import type { Block } from "../src/types/block.types";
import type { Lesson } from "../src/types/lesson.types";
import type * as Courses from "../../server/src/types/course.types";
import type * as Lessons from "../../server/src/types/lesson.types";

type Matches<A, B> = [A, B] extends [B, A] ? true : false;
type Assert<T extends true> = T;

export type CourseRequestMatches = Assert<
  Matches<GenerateCourseRequest, Courses.GenerateCourseRequest>
>;
export type LessonRequestMatches = Assert<
  Matches<GenerateLessonRequest, Lessons.GenerateLessonRequest>
>;
export type BlockMatches = Assert<
  Matches<Block, Lessons.GeneratedLesson["content"][number]>
>;
export type CanRenderGeneratedLesson = Assert<
  Lessons.GeneratedLesson extends Omit<Lesson, "_id"> ? true : false
>;
