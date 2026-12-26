import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

export type AuthSettings = { domain: string; audience: string };

export function requireUser(settings?: AuthSettings, keys?: JWTVerifyGetKey): RequestHandler {
  if (!settings) {
    return (_request, response) => {
      response.status(503).json({ error: "Authentication is not configured" });
    };
  }
  const issuer = `https://${settings.domain}/`;
  const resolveKey = keys ?? createRemoteJWKSet(new URL(".well-known/jwks.json", issuer));

  return async (request, response, next) => {
    const token = /^Bearer ([^\s]+)$/i.exec(request.headers.authorization ?? "")?.[1];
    const unauthorized = () => {
      response.set("WWW-Authenticate", "Bearer").status(401).json({ error: "Unauthorized" });
    };
    if (!token) return unauthorized();
    try {
      const { payload } = await jwtVerify(token, resolveKey, {
        issuer,
        audience: settings.audience,
        algorithms: ["RS256"],
        requiredClaims: ["sub", "exp"],
      });
      if (typeof payload.sub !== "string" || !payload.sub.trim()) return unauthorized();
      response.locals.subject = payload.sub;
    } catch {
      return unauthorized();
    }
    next();
  };
}
