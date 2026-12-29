export interface Summary {
  _id: string;
  title: string;
  description: string;
  createdAt?: string;
}
export interface Lesson {
  content?: Block[];
  isEnriched?: boolean;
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

export type Quiz = {
  type: "mcq";
  question: string;
  options: string[];
  answer: number;
  explanation?: string;
};
export type Block =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "code"; language: string; text: string }
  | { type: "video"; query?: string; url?: string }
  | Quiz;
