import type { ReactNode } from "react";
import { Route, Routes, useOutletContext } from "react-router-dom";
import { App } from "./App";
import type { Bookmarks } from "./types/bookmark.types";
import { Home } from "./pages/Home";
import { AuthPage } from "./pages/AuthPage";
import { CoursePage } from "./pages/Syllabus";
import { Explore, Library, Notice } from "./components/Library";

function Browse({ bookmarks = false }: { bookmarks?: boolean }) {
  const props = useOutletContext<Bookmarks>();
  return bookmarks ? <Explore {...props} bookmarks /> : <Home {...props} />;
}

export function AppRoutes({ account }: { account: ReactNode }) {
  return (
    <Routes>
      <Route path="login" element={<AuthPage />} />
      <Route path="signup" element={<AuthPage signup />} />
      <Route path="/" element={<App account={account} />}>
        <Route index element={<Browse />} />
        <Route path="bookmarks" element={<Browse bookmarks />} />
        <Route path="courses" element={<Library />} />
        <Route path="course/:id" element={<CoursePage />} />
        <Route path="lesson/:id" element={<CoursePage byLesson />} />
        <Route
          path="courses/:courseId/module/:moduleIndex/lesson/:lessonIndex"
          element={<CoursePage />}
        />
        <Route path="courses/:id/:lessonId?" element={<CoursePage />} />
        <Route path="explore/:id/:lessonId?" element={<CoursePage />} />
        <Route path="*" element={<Notice message="Page not found." />} />
      </Route>
    </Routes>
  );
}
