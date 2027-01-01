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
