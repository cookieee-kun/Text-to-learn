import type { CourseSummary } from "./course.types";

export interface CourseListResponse {
  items: CourseSummary[];
  nextCursor: string | null;
}

export type GenerateCourseRequest = { topic: string };
export type GenerateLessonRequest = { lessonId: string };
export type VideoSearchResponse = { videoId: string | null };
