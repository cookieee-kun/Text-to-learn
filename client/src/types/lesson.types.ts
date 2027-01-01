import type { Block } from "./block.types";

export interface Lesson {
  content?: Block[];
  isEnriched?: boolean;
  _id: string;
  title: string;
  objectives: string[];
  keyTopics: string[];
  suggestedReadings: string[];
}
