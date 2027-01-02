import { Router } from "express";
import { searchVideo } from "../controllers/youtube.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { videoSearch } from "../validators/youtube.schema.js";

export const youtube = Router();
youtube.get("/youtube", validate(videoSearch, "query"), searchVideo);
