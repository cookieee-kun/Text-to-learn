import type { AuthenticatedHandler as Handler } from "../types/http.types.js";
import type { Response } from "express";
import type { CourseChanges, CourseOutline } from "../types/course.types.js";
import { coursesFor } from "../services/course.service.js";
import type { PaginationQuery } from "../types/pagination.types.js";

type CourseHandler = Handler<{ id: string }>;

function missing(res: Response) {
  res.status(404).json({ error: "Course not found" });
}

export const create: Handler<object, CourseOutline> = async (req, res) => {
  const outline: CourseOutline = res.locals.validated;
  const course = await coursesFor(req.user!.sub).create(outline);
  res.location(`/api/courses/${course._id}`).status(201).json(course);
};

export const list: Handler<object, PaginationQuery> = async (req, res) => {
  const page: PaginationQuery = res.locals.validated;
  res.json(await coursesFor(req.user!.sub).list(page));
};

export const read: CourseHandler = async (req, res) => {
  const course = await coursesFor(req.user!.sub).find(req.params.id);
  if (!course) return missing(res);
  res.json(course);
};

export const update: Handler<{ id: string }, CourseChanges> = async (
  req,
  res,
) => {
  const changes: CourseChanges = res.locals.validated;
  const course = await coursesFor(req.user!.sub).update(req.params.id, changes);
  if (!course) return missing(res);
  res.json(course);
};

export const remove: CourseHandler = async (req, res) => {
  const deleted = await coursesFor(req.user!.sub).remove(req.params.id);
  if (!deleted) return missing(res);
  res.sendStatus(204);
};

export const forLesson: CourseHandler = async (req, res) => {
  const course = await coursesFor(req.user!.sub).forLesson(req.params.id);
  if (!course) return missing(res);
  res.json(course);
};
