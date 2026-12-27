import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Compass, LibraryBig, Bookmark, Menu, X } from "lucide-react";
import { Explore, Library, Notice } from "./components/Library";
import { Personal, Syllabus } from "./pages/Syllabus";
import { useSession } from "./hooks/useSession";
import { samples } from "./data/samples";

function Brand() {
  return (
    <Link to="/" className="brand">
      <svg aria-hidden="true" viewBox="0 0 36 36" width="34">
        <path
          fill="#126356"
          d="M1 7Q9 6 17 13V33Q10 27 1 27ZM35 7Q27 6 19 13V33Q26 27 35 27Z"
        />
        <path fill="#df9333" d="M18 0 20 5 25 7 20 9 18 14 16 9 11 7 16 5Z" />
      </svg>
      Text-to-Learn
    </Link>
  );
}
export function App({ account }: { account: ReactNode }) {
  const path = useLocation().pathname;
  const session = useSession();
  const drawer = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLElement>(null);
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem("ttl:samples") ?? "[]");
      return Array.isArray(value)
        ? value.filter((id) => samples.some((c) => c._id === id))
        : [];
    } catch {
      return [];
    }
  });
  const [storageError, setStorageError] = useState(false);
  function toggle(id: string) {
    const updated = saved.includes(id)
      ? saved.filter((s) => s !== id)
      : [...saved, id];
    setSaved(updated);
    try {
      localStorage.setItem("ttl:samples", JSON.stringify(updated));
    } catch {
      setStorageError(true);
    }
  }
  useEffect(() => {
    drawer.current?.close();
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [path]);
  const sidebar = (
    <>
      <div className="flex items-center justify-between">
        <Brand />
        <button
          className="md:hidden"
          aria-label="Close navigation"
          onClick={() => drawer.current?.close()}
        >
          <X />
        </button>
      </div>
      <nav
        onClick={() => {
          drawer.current?.close();
        }}
      >
        <NavLink
          to="/"
          className={path.startsWith("/explore/") ? "active" : undefined}
        >
          <Compass />
          Explore
        </NavLink>
        <NavLink to="/courses">
          <LibraryBig />
          My courses
        </NavLink>
        <NavLink to="/bookmarks">
          <Bookmark />
          Bookmarks
          {saved.length > 0 && <span className="ml-auto">{saved.length}</span>}
        </NavLink>
      </nav>
      <div className="mt-auto border-t border-black/10 pt-5">{account}</div>
    </>
  );
  return (
    <>
      <aside className="side hidden md:flex">{sidebar}</aside>
      <header className="md:hidden">
        <Brand />
        <button
          aria-label="Open navigation"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu />
        </button>
      </header>
      <dialog ref={drawer} aria-label="Navigation">
        <div className="side">{sidebar}</div>
      </dialog>
      <main key={path} ref={main} tabIndex={-1}>
        {storageError && (
          <p role="alert">
            Bookmarks are only available until you refresh this page.
          </p>
        )}
        <Routes key={session?.subject ?? "guest"}>
          <Route path="/" element={<Explore saved={saved} toggle={toggle} />} />
          <Route
            path="/bookmarks"
            element={
              <Explore key="saved" saved={saved} toggle={toggle} bookmarks />
            }
          />
          <Route path="/courses" element={<Library />} />
          <Route
            path="/courses/:id/:lessonId?"
            element={<Personal />}
          />
          <Route
            path="/explore/:id/:lessonId?"
            element={<Syllabus saved={saved} toggle={toggle} />}
          />
          <Route path="*" element={<Notice message="Page not found." />} />
        </Routes>
      </main>
    </>
  );
}
