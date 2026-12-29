export function CodeBlock({
  language,
  text,
}: {
  language: string;
  text: string;
}) {
  return (
    <figure className="rounded-xl bg-[#113d3f] text-white p-5">
      <figcaption className="text-xs font-bold text-amber-200 uppercase mb-3">
        {language}
      </figcaption>
      <pre className="overflow-x-auto text-sm" tabIndex={0}>
        <code>{text}</code>
      </pre>
    </figure>
  );
}
