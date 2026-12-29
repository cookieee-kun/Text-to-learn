import { z } from "zod";

const text = z.string().min(1).max(12000);
const short = z.string().trim().min(1).max(500);
export const content = z
  .array(
    z.discriminatedUnion("type", [
      z.strictObject({ type: z.literal("heading"), text: short }),
      z.strictObject({ type: z.literal("paragraph"), text }),
      z.strictObject({ type: z.literal("code"), text, language: short }),
      z
        .strictObject({
          type: z.literal("video"),
          query: short.optional(),
          url: short.optional(),
        })
        .refine(
          (value) => !!(value.query || value.url),
          "Provide a video search query",
        ),
      z
        .strictObject({
          type: z.literal("mcq"),
          question: short,
          options: z.array(short).min(2).max(8),
          answer: z.number().int().nonnegative(),
          explanation: text.optional(),
        })
        .refine(
          (value) => value.answer < value.options.length,
          "Answer must refer to an option",
        ),
    ]),
  )
  .max(80);
