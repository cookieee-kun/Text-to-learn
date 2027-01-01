import { z } from "zod";

export class GenerationError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const envelope = z.object({
  candidates: z
    .array(
      z.object({
        finishReason: z.literal("STOP"),
        content: z.object({
          parts: z.array(
            z.object({ text: z.string(), thought: z.boolean().optional() }),
          ),
        }),
      }),
    )
    .min(1),
});

const settings = z.object({
  GEMINI_API_KEY: z.string().trim().min(1),
  GEMINI_MODEL: z
    .string()
    .regex(/^[a-z0-9.-]+$/)
    .default("gemini-3.6-flash"),
});

export async function generateJson<T>(
  prompt: string,
  schema: z.ZodType<T>,
): Promise<T> {
  const config = settings.safeParse(process.env);
  if (!config.success)
    throw new GenerationError(503, "Gemini is not configured on the server.");
  const { GEMINI_API_KEY, GEMINI_MODEL } = config.data;
  const { $schema, ...responseJsonSchema } = z.toJSONSchema(schema, {
    target: "draft-7",
    // Send only portable schema constraints. Recheck the complete Zod rules on receipt.
    override: ({ jsonSchema: shape }) => {
      // Nested array bounds can exceed Gemini's structured decoding limits.
      if (shape.maxItems === 80) {
        delete shape.minItems;
        delete shape.maxItems;
      }
      delete shape.minimum;
      delete shape.maximum;
      delete shape.minLength;
      delete shape.maxLength;
      if (shape.const !== undefined) {
        shape.enum = [shape.const];
        delete shape.const;
      }
      if (shape.oneOf) {
        shape.anyOf = shape.oneOf;
        delete shape.oneOf;
      }
    },
  });
  const signal = AbortSignal.timeout(60000);
  try {
    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: "POST",
        signal,
        redirect: "error",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema,
            maxOutputTokens: 8192,
          },
        }),
      },
    );
    if (result.status === 429)
      throw new GenerationError(
        429,
        "Generation quota reached. Please try again later.",
      );
    if (!result.ok)
      throw new GenerationError(
        502,
        "Gemini could not complete the request. Try again later.",
      );
    const payload = envelope.parse(await result.json());
    const text = payload.candidates[0]!.content.parts.filter((p) => !p.thought)
      .map((p) => p.text)
      .join("");
    return schema.parse(JSON.parse(text));
  } catch (error) {
    if (error instanceof GenerationError) throw error;
    if (signal.aborted)
      throw new GenerationError(504, "Generation timed out. Please retry.");
    throw new GenerationError(
      502,
      "Couldn’t get a valid response from Gemini. Please retry.",
    );
  }
}
