import type { Block } from "../types/block.types";
import { HeadingBlock } from "./blocks/HeadingBlock";
import { ParagraphBlock } from "./blocks/ParagraphBlock";
import { CodeBlock } from "./blocks/CodeBlock";
import { VideoBlock } from "./blocks/VideoBlock";
import { MCQBlock } from "./blocks/MCQBlock";

function render(block: Block) {
  switch (block.type) {
    case "heading":
      return <HeadingBlock {...block} />;
    case "paragraph":
      return <ParagraphBlock {...block} />;
    case "code":
      return <CodeBlock {...block} />;
    case "video":
      return <VideoBlock query={block.query ?? block.url ?? ""} />;
    case "mcq":
      return <MCQBlock {...block} />;
  }
}
export function LessonRenderer({ content }: { content: Block[] }) {
  return (
    <section className="space-y-5">
      {content.map((block, i) => (
        <div key={i}>{render(block)}</div>
      ))}
    </section>
  );
}
