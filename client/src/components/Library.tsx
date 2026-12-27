import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Search,
  Layers3,
  ArrowRight,
} from "lucide-react";
import { samples } from "../data/samples";
import { useCourses } from "../hooks/useCourses";
import { useSession } from "../hooks/useSession";
import { Button } from "./ui/button";
import { Cover, NightSky } from "./Artwork";
import type { Summary } from "../types/course";

export function Notice({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="py-14 text-center space-y-4">
      <p role={retry ? "alert" : "status"}>{message}</p>
      {retry ? (
        <Button onClick={retry}>Try again</Button>
      ) : (
        <Button asChild>
          <Link to="/">Explore courses</Link>
        </Button>
      )}
    </div>
  );
}

type Props = { saved: string[]; toggle: (id: string) => void };
export function Cards({
  items,
  saved,
  toggle,
  personal = false,
}: Props & { items: Summary[]; personal?: boolean }) {
  return (
    <div className="cards">
      {items.map((item) => {
        const active = saved.includes(item._id);
        const sample = samples.find((c) => c._id === item._id);
        return (
          <article key={item._id} className="card">
            <Link
              to={personal ? "/courses/" + item._id : "/explore/" + item._id}
            >
              <Cover id={personal ? "design" : item._id} />
              <div className="p-5">
                <h3 className="flex justify-between gap-2 font-bold text-lg">
                  {item.title}
                  <ArrowUpRight size={19} className="mt-1 shrink-0" />
                </h3>
                {sample ? (
                  <div className="meta">
                    <Layers3 /> {sample.modules.length} modules <span>·</span>{" "}
                    <BookOpen />{" "}
                    {sample.modules.flatMap((m) => m.lessons).length} lessons
                  </div>
                ) : (
                  <p className="text-sm mt-2 text-stone-600 line-clamp-3">
                    {item.description}
                  </p>
                )}
              </div>
            </Link>
            {!personal && (
              <button
                className="save"
                aria-label={`Bookmark ${item.title}`}
                aria-pressed={active}
                onClick={() => toggle(item._id)}
              >
                <Bookmark size={17} fill={active ? "currentColor" : "none"} />
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function Explore({
  bookmarks = false,
  ...props
}: Props & { bookmarks?: boolean }) {
  const [query, setQuery] = useState("");
  const [featured] = samples;
  const visible = samples
    .filter((c) => (bookmarks ? props.saved.includes(c._id) : true))
    .filter((c) =>
      (c.title + " " + c.description)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  const hero = !bookmarks && !query.trim() && featured;
  const cards = hero ? visible.slice(1) : visible;
  return (
    <>
      <div className="heading">
        <h1>{bookmarks ? "Bookmarks" : "Explore courses"}</h1>
        <label className="search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search courses"
            aria-label="Search courses"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
      </div>
      {hero && (
        <section className="hero">
          <NightSky />
          <div className="relative">
            <div className="eyebrow">✦ &nbsp; Featured course</div>
            <h2>{hero.title}</h2>
            <p>{hero.description}</p>
            <Button variant="light" asChild>
              <Link to="/explore/astronomy">
                View syllabus <ArrowRight size={17} />
              </Link>
            </Button>
          </div>
        </section>
      )}
      {cards.length ? (
        <>
          <h2 className="section-title">
            {bookmarks
              ? "Saved on this device"
              : hero
                ? "More sample courses"
                : "Search results"}
          </h2>
          <Cards items={cards} {...props} />
        </>
      ) : query ? (
        <div className="py-12 text-center">
          <p role="status">No matching courses.</p>
          <Button className="mt-4" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </div>
      ) : (
        <Notice message="Bookmark a sample course to find it here." />
      )}
    </>
  );
}
export function Library() {
  const session = useSession();
  const { items, loading, error, refresh, more, next } = useCourses();
  return (
    <>
      <h1>My courses</h1>
      {!session ? (
        <Notice message="Sign in to view your personal courses." />
      ) : (
        <div className="mt-8 space-y-6">
          <Cards items={items} personal saved={[]} toggle={() => {}} />
          {loading ? (
            <p role="status">Loading courses…</p>
          ) : error ? (
            <Notice message={error} retry={refresh} />
          ) : next ? (
            <Button onClick={more}>Load more</Button>
          ) : (
            !items.length && (
              <Notice message="Your library is empty. Browse a sample syllabus to get started." />
            )
          )}
        </div>
      )}
    </>
  );
}
