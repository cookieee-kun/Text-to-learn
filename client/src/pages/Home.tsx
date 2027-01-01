import { Explore, Library } from "../components/Library";
import { PromptForm } from "../components/PromptForm";
import { useSession } from "../hooks/useSession";
export type Bookmarks = { saved: string[]; toggle: (id: string) => void };
export function Home(props: Bookmarks) {
  const session = useSession();
  return (
    <>
      <h1 className="mb-6">Explore courses</h1>
      <PromptForm />
      {session && <Library embedded />}
      <Explore {...props} />
    </>
  );
}
