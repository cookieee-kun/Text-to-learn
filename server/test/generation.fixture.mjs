import { outline } from "./outline.fixture.mjs";

const example = outline();
export const syllabus = {
  ...example,
  tags: ["Accessibility"],
  modules: example.modules.map((m) => ({
    title: m.title,
    lessons: m.lessons.map((l) => l.title),
  })),
};
export const lessonDetails = {
  ...example.modules[0].lessons[0],
  content: [
    { type: "heading", text: "Navigation" },
    {
      type: "paragraph",
      text: "Use the Tab key to move between interactive elements.",
    },
    { type: "video", query: "Keyboard navigation in a browser" },
    ...[1, 2, 3, 4].map((i) => ({
      type: "mcq",
      question: "Question " + i,
      options: ["Tab", "Shift"],
      answer: 0,
      explanation: "Tab moves focus.",
    })),
  ],
};
export function completion(value) {
  return Response.json({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(value) }] },
      },
    ],
  });
}
