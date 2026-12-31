import { useRef, useEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Compass, LibraryBig, Bookmark, Menu, X } from "lucide-react";
function Brand() {
  return (
    <Link to="/" className="brand">
      <svg aria-hidden="true" viewBox="0 0 36 36" width="34">
        <path
          fill="var(--color-accent)"
          d="M1 7Q9 6 17 13V33Q10 27 1 27ZM35 7Q27 6 19 13V33Q26 27 35 27Z"
        />
        <path fill="#df9333" d="M18 0 20 5 25 7 20 9 18 14 16 9 11 7 16 5Z" />
      </svg>
      Text-to-Learn
    </Link>
  );
}
export function SidebarNavigation({
  account,
  count,
}: {
  account: ReactNode;
  count: number;
}) {
  const path = useLocation().pathname;
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    drawer.current?.close();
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
          {count > 0 && <span className="ml-auto">{count}</span>}
        </NavLink>
      </nav>
      <div className="mt-auto border-t border-line pt-5">{account}</div>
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
    </>
  );
}
