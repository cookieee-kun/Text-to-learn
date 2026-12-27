import type { Session } from "../context/SessionContext";
import type { Course, CoursePage } from "../types/course";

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
export function getCourse(session: Session, id: string, signal: AbortSignal) {
  return request<Course>(session, "/" + encodeURIComponent(id), signal);
}
export function getLibrary(
  session: Session,
  cursor: string,
  signal: AbortSignal,
) {
  return request<CoursePage>(
    session,
    cursor ? "?before=" + encodeURIComponent(cursor) : "",
    signal,
  );
}
