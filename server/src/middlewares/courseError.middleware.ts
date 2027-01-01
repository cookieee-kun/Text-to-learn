import { GenerationError } from "../services/gemini.service.js";
import type { ErrorRequestHandler } from "express";
import { z } from "zod";

export const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof GenerationError)
    return res.status(error.status).json({ error: error.message });
  if (error instanceof z.ZodError) {
    return res
      .status(400)
      .json({ error: "Invalid request", issues: error.issues });
  }
  if (error.status === 413)
    return res.status(413).json({ error: "Request too large" });
  if (error.status === 400)
    return res.status(400).json({ error: "Malformed request" });
  if (error.status === 415)
    return res.status(415).json({ error: "Unsupported encoding" });
  console.error("Course request failed", error.name);
  res.status(500).json({ error: "Course request failed" });
};
