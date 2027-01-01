import type { Bookmarks } from "./types/bookmark.types";
import { ThemeToggle } from "./components/ThemeToggle";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { SidebarNavigation } from "./components/SidebarNavigation";
import { ErrorMessage } from "./components/ErrorMessage";
import { useSession } from "./hooks/useSession";
import { samples } from "./data/samples";
export function App({ account }: { account: ReactNode }) {
  const path = useLocation().pathname;
  const session = useSession();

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
    main.current?.focus();
    window.scrollTo(0, 0);
  }, [path]);

  return (
    <>
      <SidebarNavigation account={account} count={saved.length} />
      <main key={path} ref={main} tabIndex={-1}>
        <div className="topbar">
          <Link to="/">Course library</Link>
          <ThemeToggle />
          {session ? (
            <span>{session.name}</span>
          ) : (
            <div className="flex gap-4">
              <Link className="md:hidden" to="/login">
                Sign in
              </Link>
              <Link to="/signup">Sign up</Link>
            </div>
          )}
        </div>
        {storageError && (
          <ErrorMessage message="Bookmarks are only available until you refresh this page." />
        )}
        <Outlet
          key={session?.subject ?? "guest"}
          context={{ saved, toggle } satisfies Bookmarks}
        />
      </main>
    </>
  );
}
