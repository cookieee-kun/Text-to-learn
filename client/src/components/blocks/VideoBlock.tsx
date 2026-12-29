import { Video } from "lucide-react";
export function VideoBlock({ query }: { query: string }) {
  return (
    <a
      className="flex items-center gap-3 rounded-xl bg-[#edf4ef] p-4 text-teal-900 hover:underline"
      href={
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent(query)
      }
      target="_blank"
      rel="noopener noreferrer"
    >
      <Video className="shrink-0" />
      Search YouTube for “{query}”
    </a>
  );
}
