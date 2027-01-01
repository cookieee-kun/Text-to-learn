import { createContext } from "react";
import type { Session } from "../types/auth.types";

export const SessionContext = createContext<Session | null>(null);
