import { LessonRenderer } from "../components/LessonRenderer";
import { SaveSample } from "../components/SaveSample";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown, BookOpen } from "lucide-react";
import { samples } from "../data/samples";
import type { Course } from "../types/course";
import { useCourses } from "../hooks/useCourses";
import { useSession } from "../hooks/useSession";
import { Notice } from "../components/Library";
import { Button } from "../components/ui/button";

import { LoadingSpinner } from "../components/LoadingSpinner";
import { useOutletContext } from "react-router-dom";
import type { Bookmarks } from "./Home";

export function CoursePage({ byLesson = false }: { byLesson?: boolean }) {
  const { id, courseId } = useParams();
  const bookmarks = useOutletContext<Bookmarks>();
  const sample = !byLesson && samples.find((c) => c._id === (courseId ?? id));
  return sample ? (
    <Syllabus {...bookmarks} />
  ) : (
    <Personal byLesson={byLesson} />
  );
}
function Personal({ byLesson }: { byLesson: boolean }) {
  const { id, courseId } = useParams();
  const session = useSession();
  const { course, error, refresh } = useCourses(courseId ?? id, byLesson);
  if (!session) return <Notice message="Sign in to access this course." />;
  if (error) return <Notice message={error} retry={refresh} />;
  return course ? (
    <Syllabus course={course} direct={byLesson ? id : undefined} />
  ) : (
    <LoadingSpinner message="Loading syllabus…" />
  );
}

function Syllabus({
  course,
  saved,
  toggle,
  direct,
}: {
  course?: Course;
  saved?: string[];
  toggle?: (id: string) => void;
  direct?: string;
}) {
  const { id, courseId, lessonId, moduleIndex, lessonIndex } = useParams();
  const current = course ?? samples.find((s) => s._id === (courseId ?? id));
  if (!current) return <Notice message="Course unavailable." />;
  const base = "/course/" + current._id;
  const entries = current.modules.flatMap((m, i) =>
    m.lessons.map((lesson, j) => ({
      lesson,
      path: `/courses/${current._id}/module/${i}/lesson/${j}`,
    })),
  );
  const lessons = entries.map((e) => e.lesson);
  const url = (id: string) =>
    entries.find((e) => e.lesson._id === id)?.path ?? base;
  const index = entries.findIndex(({ lesson, path }) =>
    moduleIndex !== undefined
      ? path ===
        `/courses/${current._id}/module/${moduleIndex}/lesson/${lessonIndex}`
      : lesson._id === (direct ?? lessonId),
  );
  const lesson = lessons[index];
  if ((direct || lessonId || moduleIndex !== undefined) && !lesson)
    return <Notice message="Lesson unavailable." />;
  const prev = lessons[index - 1],
    next = lessons[index + 1];
  return (
    <div className="reader">
      <Link className="back" to={lesson ? base : course ? "/courses" : "/"}>
        <ArrowLeft size={16} />
        {lesson ? current.title : course ? "My courses" : "Explore courses"}
      </Link>
      <div className="eyebrow">
        {lesson
          ? `Lesson ${index + 1} of ${lessons.length}`
          : course
            ? "Course syllabus"
            : "Sample syllabus"}
      </div>
      <h1>{lesson?.title ?? current.title}</h1>
      {lesson ? (
        <>

          {[
            ["Learning objectives", lesson.objectives],
            ["Key topics", lesson.keyTopics],
            ["Suggested readings", lesson.suggestedReadings],
          ].map(([title, items]) => (
            <section key={String(title)}>
              <h2>{title}</h2>
              <ul>
                {Array.isArray(items) &&
                  items.map((item, i) => <li key={i}>{item}</li>)}
              </ul>
            </section>
          ))}
          {!!lesson.content?.length && <LessonRenderer key={lesson._id} content={lesson.content} />}
          <div className="flex justify-between flex-wrap gap-3 mt-8">
            {prev && (
              <Button asChild variant="ghost">
                <Link to={url(prev._id)}>
                  <ArrowLeft size={16} /> Previous
                </Link>
              </Button>
            )}
            <Button asChild>
              <Link to={next ? url(next._id) : base}>
                {next ? "Next lesson" : "Back to syllabus"}
                <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 text-stone-600">{current.description}</p>
          <div className="my-6 flex gap-5 items-center flex-wrap">
            <Button asChild>
              <Link to={entries[0]?.path ?? base}>
                First lesson <ArrowRight size={16} />
              </Link>
            </Button>
            {!course && <SaveSample course={current} />}
            {toggle && (
              <Button
                variant="ghost"
                aria-pressed={saved?.includes(current._id)}
                onClick={() => toggle(current._id)}
              >
                {saved?.includes(current._id) ? "Remove bookmark" : "Bookmark"}
              </Button>
            )}
            {current.modules.length} modules · {lessons.length} lessons
          </div>
          {current.modules.map((m, i) => (
            <details key={m._id} open={i === 0}>
              <summary>
                <span>0{i + 1}</span>
                {m.title}
                <ChevronDown size={18} />
              </summary>
              {m.lessons.map((l) => (
                <Link key={l._id} to={url(l._id)}>
                  <BookOpen size={17} />
                  {l.title}
                  <ArrowRight size={16} />
                </Link>
              ))}
            </details>
          ))}
        </>
      )}
    </div>
  );
}
