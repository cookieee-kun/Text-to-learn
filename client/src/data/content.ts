import type { Block } from "../types/block.types";

export const firstLessons: Record<string, Block[]> = {
  python: [
    { type: "heading", text: "Give a value a name" },
    {
      type: "paragraph",
      text: "A variable lets you reuse a value. Python evaluates the expression to the right of the equals sign, then assigns the result to the name on the left.",
    },
    {
      type: "code",
      language: "python",
      text: "minutes = 25\nsessions = 3\ntotal = minutes * sessions\nprint(total)  # 75",
    },
    {
      type: "paragraph",
      text: "Change sessions to 4 before calculating total. The same expression now gives 100 minutes.",
    },
    { type: "video", query: "Python variables and arithmetic for beginners" },
    {
      type: "mcq",
      question:
        "If minutes is 25 and sessions is 2, what does print(total) display?",
      options: ["27", "50", "252"],
      answer: 1,
      explanation: "The * operator multiplies the two numbers.",
    },
  ],
  astronomy: [
    { type: "heading", text: "Two angles locate a star" },
    {
      type: "paragraph",
      text: "Face north. Measure clockwise along the horizon to find azimuth. East is 90° and south is 180°. Now look up. Altitude measures the angle above the horizon, from 0° to 90° at the zenith.",
    },
    { type: "video", query: "Altitude and azimuth night sky coordinates" },
    {
      type: "mcq",
      question:
        "Where should you look for a star at azimuth 90° and altitude 45°?",
      options: [
        "Halfway up the eastern sky",
        "Directly overhead",
        "On the southern horizon",
      ],
      answer: 0,
      explanation:
        "An azimuth of 90° points east. An altitude of 45° is halfway to the zenith.",
    },
  ],
  design: [
    { type: "heading", text: "Design the gaps" },
    {
      type: "paragraph",
      text: "Draw three identical circles. Move two close together and leave the third on its own. The empty space makes the isolated circle stand out without changing its color or size.",
    },
    {
      type: "mcq",
      question: "What changed the emphasis?",
      options: ["Hue", "Spacing"],
      answer: 1,
    },
  ],
  music: [
    { type: "heading", text: "Finding the beat" },
    {
      type: "paragraph",
      text: "Tap once each second for 15 seconds. You are holding a tempo of 60 beats per minute. Keep tapping while singing a melody and notice how several notes can fall between taps.",
    },
    {
      type: "mcq",
      question: "How many beats per minute is two taps per second?",
      options: ["30", "60", "120"],
      answer: 2,
    },
  ],
};
