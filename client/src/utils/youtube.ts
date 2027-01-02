import type { Session } from "../types/auth.types";
import type { VideoSearchResponse } from "../types/api.types";

export async function getVideo(session: Session, query: string, signal: AbortSignal) {
  const token = await session.token();
  const response = await fetch("/api/youtube?" + new URLSearchParams({ query }), {
    headers: { Authorization: "Bearer " + token },
    signal,
  });
  if (!response.ok) throw new Error("Video unavailable");
  const { videoId }: VideoSearchResponse = await response.json();
  if (videoId !== null && (typeof videoId !== "string" || !/^[\w-]{11}$/.test(videoId)))
    throw new Error("Invalid video ID");
  return videoId;
}
