import type { Request, RequestHandler } from "express";

export type AuthenticatedHandler<Params = object> = RequestHandler<
  Params, unknown, unknown, Request["query"], { subject: string }
>;
