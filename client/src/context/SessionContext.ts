import { createContext } from "react";
export type Session = {
  subject: string;
  name: string;
  token: () => Promise<string>;
};
export const SessionContext = createContext<Session | null>(null);
