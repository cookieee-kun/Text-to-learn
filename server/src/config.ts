import { z } from "zod";

export const environment = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\/\S+$/)
    .default("mongodb://127.0.0.1:27018/text_to_learn"),
});

export const authEnvironment = z.object({
  AUTH0_DOMAIN: z.hostname(),
  AUTH0_AUDIENCE: z.string().trim().min(1),
});

export function readAuthSettings(env: NodeJS.ProcessEnv) {
  if (!env.AUTH0_DOMAIN && !env.AUTH0_AUDIENCE && env.NODE_ENV !== "production") {
    return undefined;
  }
  const config = authEnvironment.parse(env);
  return { domain: config.AUTH0_DOMAIN, audience: config.AUTH0_AUDIENCE };
}
