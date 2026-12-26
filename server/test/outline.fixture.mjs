export function outline(moduleCount = 3, lessonCount = 3) {
  return {
    title: "Web accessibility",
    description: "Build accessible web interfaces.",
    modules: Array.from({ length: moduleCount }, (_, i) => ({
      title: `Module ${i + 1}`,
      lessons: Array.from({ length: lessonCount }, (_, j) => ({
        title: `Lesson ${i + 1}.${j + 1}`,
        objectives: ["Identify barriers for keyboard users"],
        keyTopics: ["Focus order", "Navigation"],
        suggestedReadings: ["WAI keyboard accessibility guide"],
      })),
    })),
  };
}
