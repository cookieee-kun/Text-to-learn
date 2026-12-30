import { Button } from "./ui/button";
export function ErrorMessage({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="my-3 space-y-2 text-red-800">
      <p role="alert">{message}</p>
      {retry && <Button onClick={retry}>Try again</Button>}
    </div>
  );
}
