import { LoaderCircle } from "lucide-react";
export function LoadingSpinner({ message = "Loading…" }: { message?: string }) {
  return (
    <p role="status" className="flex items-center gap-2 py-4">
      <LoaderCircle size={18} className="motion-safe:animate-spin" />
      {message}
    </p>
  );
}
