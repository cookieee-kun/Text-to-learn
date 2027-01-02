import { z } from "zod";

export const videoSearch = z.strictObject({
  query: z.string().trim().min(1).max(500),
});
