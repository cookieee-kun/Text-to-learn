import type { Request, RequestHandler } from "express";

export type AuthenticatedHandler<
  Params = object,
  Validated = unknown,
> = RequestHandler<
  Params,
  unknown,
  unknown,
  Request["query"],
  { validated: Validated }
>;

import type { UserProfile } from "../services/auth0.service.js";
declare global {
  namespace Express {
    interface Request {
      user?: UserProfile;
    }
  }
}
