import type { Request, RequestHandler } from "express";

export type AuthenticatedHandler<
  Params = object,
  Validated = unknown,
> = RequestHandler<
  Params,
  unknown,
  unknown,
  Request["query"],
  { subject: string; validated: Validated }
>;
