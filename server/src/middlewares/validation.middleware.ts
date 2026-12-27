import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export function validate(
  schema: ZodType,
  source: "body" | "query" = "body",
): RequestHandler {
  return (req, res, next) => {
    res.locals.validated = schema.parse(req[source]);
    next();
  };
}
