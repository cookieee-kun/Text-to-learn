import { useEffect, useState } from "react";
import { useSession } from "./useSession";
import { getCourse, getLibrary } from "../utils/courses";
import type { Course, CourseSummary } from "../types/course.types";

export function useCourses(id?: string, byLesson = false) {
  const session = useSession();
  const [data, setData] = useState<{
    items: CourseSummary[];
    course?: Course;
    next?: string | null;
  }>({ items: [] });
  const [cursor, setCursor] = useState("");
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError("");
    async function load() {
      if (!session) return;
      if (id) {
        const course = await getCourse(session, id, signal, byLesson);
        if (!signal.aborted) setData({ items: [], course });
      } else {
        const page = await getLibrary(session, cursor, signal);
        if (!signal.aborted)
          setData((prev) => ({
            items: cursor ? [...prev.items, ...page.items] : page.items,
            next: page.nextCursor,
          }));
      }
    }
    load()
      .catch((e) => {
        if (!signal.aborted)
          setError(
            e.message === "Course unavailable."
              ? e.message
              : "Couldn’t load courses. Please try again.",
          );
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [session, id, byLesson, cursor, retry]);
  return {
    ...data,
    loading,
    error,
    refresh: () => setRetry((x) => x + 1),
    more: () => setCursor(data.next ?? ""),
  };
}
