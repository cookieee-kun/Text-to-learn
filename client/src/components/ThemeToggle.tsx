import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

function isDark() {
  const preference = document.documentElement.dataset.theme;
  return preference
    ? preference === "dark"
    : !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const sync = () => setDark(isDark());
    media?.addEventListener("change", sync);
    return () => media?.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem("ttl:theme", theme);
    } catch {
      // Keep the choice for this page when the browser blocks storage.
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
    >
      {dark ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
