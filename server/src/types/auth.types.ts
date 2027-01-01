import type { z } from "zod";
import type { profile } from "../validators/auth.schema.js";
import type { readAuthSettings } from "../config/env.js";

export type UserProfile = z.infer<typeof profile>;
export type AuthSettings = NonNullable<ReturnType<typeof readAuthSettings>>;
