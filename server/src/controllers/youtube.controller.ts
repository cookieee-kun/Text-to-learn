import type { RequestHandler } from "express";
import { findVideo } from "../services/youtube.service.js";

export const searchVideo: RequestHandler = async (_req, res) => {
  const key = process.env.YOUTUBE_API_KEY?.trim();
  if (!key) return res.status(503).json({ error: "Video search unavailable" });
  try {
    const videoId = await findVideo(res.locals.validated.query, key);
    res.set("Cache-Control", "private, max-age=900").json({ videoId });
  } catch {
    res.status(502).json({ error: "Video search failed" });
  }
};
