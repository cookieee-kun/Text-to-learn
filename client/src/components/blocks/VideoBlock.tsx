import type { Session } from "../../types/auth.types";
import { useEffect, useState } from "react";
import { Video } from "lucide-react";
import { useSession } from "../../hooks/useSession";
import { getVideo } from "../../utils/youtube";
import { Button } from "../ui/button";

export function VideoBlock({ query }: { query: string }) {
  const session = useSession();
  return (
    <div className="space-y-3 rounded-xl bg-selected p-4">
      {session && <Player key={query} query={query} session={session} />}
      <a
        className="flex items-center gap-3 text-accent hover:underline"
        href={"https://www.youtube.com/results?search_query=" + encodeURIComponent(query)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Video aria-hidden="true" />
        Search YouTube for “{query}”
      </a>
    </div>
  );
}

function Player({ session, query }: { session: Session; query: string }) {
  const [request, setRequest] = useState<AbortController>();
  const [videoId, setVideoId] = useState<string>();
  const [message, setMessage] = useState("");
  useEffect(() => () => request?.abort(), [request]);

  async function load() {
    const controller = new AbortController();
    setRequest(controller);
    setMessage("");
    try {
      const id = await getVideo(session, query, controller.signal);
      if (id) setVideoId(id);
      else setMessage("No embeddable video found.");
    } catch {
      if (!controller.signal.aborted) setMessage("Video unavailable. Try searching YouTube.");
    } finally {
      setRequest(undefined);
    }
  }

  if (videoId) return (
    <iframe
      className="aspect-video w-full rounded-lg"
      title={"Video lesson: " + query}
      src={"https://www.youtube-nocookie.com/embed/" + videoId}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );

  return (
    <>
      <Button type="button" onClick={load} disabled={!!request}>
        {request ? "Finding video…" : message ? "Try again" : "Load video"}
      </Button>
      {message && <p role="status">{message}</p>}
    </>
  );
}
