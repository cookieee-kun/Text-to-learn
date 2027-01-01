import { useState, useEffect } from "react";
import type { Lesson } from "../types/course";
import { useSession } from "../hooks/useSession";
import { generate } from "../utils/courses";
import { ErrorMessage } from "./ErrorMessage";
import { LoadingSpinner } from "./LoadingSpinner";
import { LessonRenderer } from "./LessonRenderer";

export function LessonContent({
  lesson,
  personal,
}: {
  lesson: Lesson;
  personal: boolean;
}) {
  const session = useSession();
  const [details, setDetails] = useState(lesson);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const needsContent = personal && !details.content?.length;
  useEffect(() => {
    if (!session || !needsContent) return;
    const controller = new AbortController();
    const { signal } = controller;
    setError("");
    generate<Lesson>(session, { lessonId: lesson._id }, signal)
      .then((result) => {
        if (!signal.aborted) setDetails(result);
      })
      .catch((err) => {
        if (!signal.aborted)
          setError(
            err instanceof Error
              ? err.message
              : "Couldn’t generate this lesson.",
          );
      });
    return () => controller.abort();
  }, [lesson._id, session, attempt, needsContent]);
  if (error)
    return (
      <ErrorMessage message={error} retry={() => setAttempt((n) => n + 1)} />
    );
  if (needsContent)
    return <LoadingSpinner message="Preparing this lesson and its quiz…" />;
  return (
    <>
      <section>
        <h2>Learning objectives</h2>
        <ul>
          {details.objectives.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>
      {!!details.content?.length && (
        <LessonRenderer content={details.content} />
      )}
      <section>
        <h2>Key topics</h2>
        <ul>
          {details.keyTopics.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Suggested readings</h2>
        <ul>
          {details.suggestedReadings.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
