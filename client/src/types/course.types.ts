import type { Lesson } from "./lesson.types";

export interface CourseSummary {
  _id: string;
  title: string;
  description: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CourseModule {
  _id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course extends CourseSummary {
  modules: CourseModule[];
}
