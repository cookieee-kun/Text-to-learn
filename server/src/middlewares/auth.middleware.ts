import { Router, type RequestHandler, type ErrorRequestHandler } from "express";
import { auth, type PublicKeyInput } from "express-oauth2-jwt-bearer";
import { getUserInfo } from "../services/auth0.service.js";

export type AuthSettings = { domain: string; audience: string };

export function requireUser(
  settings?: AuthSettings,
  publicKey?: PublicKeyInput,
  lookup = getUserInfo,
): RequestHandler {
  if (!settings) {
    return (_req, res) => {
      res.status(503).json({ error: "Authentication is not configured" });
    };
  }
  const issuer = `https://${settings.domain}/`;
  const router = Router();
  router.use(
    auth({
      issuer,
      audience: settings.audience,
      tokenSigningAlg: "RS256",
      ...(publicKey
        ? { publicKey }
        : { jwksUri: issuer + ".well-known/jwks.json" }),
    }),
  );
  const reject: ErrorRequestHandler = (_err, _req, res, _next) => {
    res
      .set("WWW-Authenticate", "Bearer")
      .status(401)
      .json({ error: "Unauthorized" });
  };
  router.use(reject);
  router.use(async (req, res, next) => {
    const sub = req.auth?.payload.sub;
    if (
      !req.auth ||
      typeof sub !== "string" ||
      !sub.trim() ||
      !req.auth.payload.exp
    ) {
      return res.status(401).json({ error: "Unauthorized" });
    }
    try {
      const user = await lookup(issuer, req.auth.token);
      if (user?.sub !== sub)
        return res.status(401).json({ error: "Unauthorized" });
      req.user = user;
    } catch {
      return res.status(503).json({ error: "Unable to retrieve user profile" });
    }
    next();
  });
  return router;
}
