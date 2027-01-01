import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSession } from "../hooks/useSession";
import type { Course } from "../types/course.types";
import { saveSample } from "../utils/courses";
import { Button } from "./ui/button";
import { ErrorMessage } from "./ErrorMessage";

export function SaveSample({ course }: { course: Course }) {
  const session = useSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!session) return null;
  return (
    <>
      <Button
        variant="ghost"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setFailed(false);
          try {
            const copy = await saveSample(session, course);
            navigate("/course/" + copy._id);
          } catch {
            setBusy(false);
            setFailed(true);
          }
        }}
      >
        {busy ? "Saving…" : "Save sample"}
      </Button>
      {failed && (
        <ErrorMessage message="Couldn’t save the sample. Try again." />
      )}
    </>
  );
}
