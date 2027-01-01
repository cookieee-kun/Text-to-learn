import type { Session } from "../types/auth.types";
import type {
  CourseListResponse,
  GenerateCourseRequest,
  GenerateLessonRequest,
} from "../types/api.types";
import type { Lesson } from "../types/lesson.types";
import type { Course } from "../types/course.types";

async function request<T>(
  session: Session,
  path: string,
  signal: AbortSignal,
): Promise<T> {
  const token = await session.token();
  const res = await fetch("/api/courses" + path, {
    headers: { Authorization: "Bearer " + token },
    signal,
  });
  if (!res.ok)
    throw new Error(
      res.status === 404
        ? "Course unavailable."
        : "Couldn’t load courses. Please try again.",
    );
  return res.json();
}
export function getCourse(
  session: Session,
  id: string,
  signal: AbortSignal,
  byLesson = false,
) {
  return request<Course>(
    session,
    (byLesson ? "/lesson/" : "/") + encodeURIComponent(id),
    signal,
  );
}
export function getLibrary(
  session: Session,
  cursor: string,
  signal: AbortSignal,
) {
  return request<CourseListResponse>(
    session,
    cursor ? "?before=" + encodeURIComponent(cursor) : "",
    signal,
  );
}

export async function saveSample(
  session: Session,
  course: Course,
): Promise<Course> {
  const token = await session.token();
  const response = await fetch("/api/save-course", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: course.title,
      description: course.description,
      tags: [course._id],
      modules: course.modules.map(({ title, lessons }) => ({
        title,
        lessons: lessons.map(
          ({ title, content, objectives, keyTopics, suggestedReadings }) => ({
            title,
            content,
            objectives,
            keyTopics,
            suggestedReadings,
          }),
        ),
      })),
    }),
  });
  if (!response.ok) throw new Error("Save failed");
  return response.json();
}

export function generate(
  session: Session,
  input: GenerateCourseRequest,
  signal: AbortSignal,
): Promise<Course>;
export function generate(
  session: Session,
  input: GenerateLessonRequest,
  signal: AbortSignal,
): Promise<Lesson>;
export async function generate(
  session: Session,
  input: GenerateCourseRequest | GenerateLessonRequest,
  signal: AbortSignal,
): Promise<Course | Lesson> {
  const token = await session.token();
  signal.throwIfAborted();
  const endpoint = "topic" in input ? "generate-course" : "generate-lesson";
  const response = await fetch("/api/" + endpoint, {
    method: "POST",
    signal,
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "Generation failed. Please try again.",
    );
  }
  return response.json();
}
