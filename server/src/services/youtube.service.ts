import { z } from "zod";

const searchResult = z.object({
  items: z.array(z.object({
    id: z.object({ videoId: z.string().regex(/^[a-zA-Z0-9_-]{11}$/) }),
  })),
});

export async function findVideo(query: string, key: string) {
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    videoEmbeddable: "true",
    videoSyndicated: "true",
    maxResults: "1",
    fields: "items(id/videoId)",
  }).toString();
  const response = await fetch(url, {
    headers: { "X-Goog-Api-Key": key },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("YouTube search failed");
  return searchResult.parse(await response.json()).items[0]?.id.videoId ?? null;
}
