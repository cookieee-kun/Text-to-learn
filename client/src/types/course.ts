export interface Summary {
  _id: string;
  title: string;
  description: string;
  createdAt?: string;
}
export interface Lesson {
  _id: string;
  title: string;
  objectives: string[];
  keyTopics: string[];
  suggestedReadings: string[];
}
export interface Course extends Summary {
  modules: { _id: string; title: string; lessons: Lesson[] }[];
}
export interface CoursePage {
  items: Summary[];
  nextCursor: string | null;
}
