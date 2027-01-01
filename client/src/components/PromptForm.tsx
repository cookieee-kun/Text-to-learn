import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../hooks/useSession";
import { generate } from "../utils/courses";
import type { Course } from "../types/course";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ErrorMessage";
import { LoadingSpinner } from "./LoadingSpinner";

const draftKey = "ttl:topic";
export function PromptForm() {
  const [topic, setTopic] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? "";
    } catch {
      return "";
    }
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const current = useRef<AbortController | null>(null);
  const session = useSession();
  const navigate = useNavigate();
  useEffect(() => () => current.current?.abort(), []);
  return (
    <form
      className="mb-7 rounded-2xl border border-stone-200 bg-white p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (current.current) return;
        if (!topic.trim()) return setError("Enter a topic to get started.");
        if (!session) {
          try {
            sessionStorage.setItem(draftKey, topic);
          } catch {
            /* Storage may be unavailable. */
          }
          navigate("/login");
          return;
        }
        const controller = new AbortController();
        current.current = controller;
        setBusy(true);
        setError("");
        try {
          const created = await generate<Course>(
            session,
            { topic: topic.trim() },
            controller.signal,
          );
          if (controller.signal.aborted) return;
          try {
            sessionStorage.removeItem(draftKey);
          } catch {
            /* Nothing to clear. */
          }
          navigate("/course/" + created._id);
        } catch (err) {
          if (!controller.signal.aborted)
            setError(
              err instanceof Error
                ? err.message
                : "Couldn’t generate your outline.",
            );
        } finally {
          current.current = null;
          if (!controller.signal.aborted) setBusy(false);
        }
      }}
    >
      <label className="font-bold" htmlFor="topic">
        What would you like to learn?
      </label>
      <div className="flex flex-wrap mt-3 gap-3">
        <input
          id="topic"
          className="flex-1 min-w-0 basis-64 rounded-xl border border-stone-300 p-3"
          value={topic}
          maxLength={500}
          placeholder="Try Python for data analysis"
          onChange={(e) => {
            setTopic(e.target.value);
            setError("");
          }}
          disabled={busy}
          required
        />
        <Button disabled={busy}>
          <Sparkles size={17} />
          {session ? "Generate course" : "Sign in to generate"}
        </Button>
      </div>
      {busy ? (
        <LoadingSpinner message="Building and saving your syllabus…" />
      ) : (
        <p className="mt-2 text-sm text-stone-600">
          Gemini builds your syllabus first. Open a lesson to generate its
          content.
        </p>
      )}
      {error && <ErrorMessage message={error} />}
    </form>
  );
}
