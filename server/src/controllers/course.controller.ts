import type { AuthenticatedHandler as Handler } from "../types/http.js";
import type { Response } from "express";
import { courseChanges, courseOutline } from "../validators/outline.schema.js";
import { coursesFor } from "../services/course.service.js";
import { pagination } from "../validators/course.schema.js";

type CourseHandler = Handler<{ id: string }>;

function missing(res: Response) {
  res.status(404).json({ error: "Course not found" });
}

export const create: Handler = async (req, res) => {
  const outline = courseOutline.parse(req.body);
  const course = await coursesFor(res.locals.subject).create(outline);
  res.location(`/api/courses/${course._id}`).status(201).json(course);
};

export const list: Handler = async (req, res) => {
  const page = pagination.parse(req.query);
  res.json(await coursesFor(res.locals.subject).list(page));
};

export const read: CourseHandler = async (req, res) => {
  const course = await coursesFor(res.locals.subject).find(req.params.id);
  if (!course) return missing(res);
  res.json(course);
};

export const update: CourseHandler = async (req, res) => {
  const changes = courseChanges.parse(req.body);
  const course = await coursesFor(res.locals.subject).update(req.params.id, changes);
  if (!course) return missing(res);
  res.json(course);
};

export const remove: CourseHandler = async (req, res) => {
  const deleted = await coursesFor(res.locals.subject).remove(req.params.id);
  if (!deleted) return missing(res);
  res.sendStatus(204);
};
