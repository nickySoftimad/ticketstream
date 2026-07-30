import rateLimit from "express-rate-limit";
import type { Request } from "express";

/**
 * tRPC batches calls into a single request whose path lists procedure names,
 * e.g. /api/trpc/agentAuth.login,agentAuth.me — matching on that path segment
 * is how we target specific procedures without a per-procedure middleware.
 */
export function pathIncludesProcedure(req: Request, procedure: string): boolean {
  return req.path.split("/").some(segment => segment.split(",").includes(procedure));
}

/** Throttles login attempts per IP to slow down credential brute-forcing. */
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Trop de tentatives de connexion. Réessayez dans quelques minutes." },
  skip: req =>
    !pathIncludesProcedure(req, "agentAuth.login") &&
    !pathIncludesProcedure(req, "customerAuth.login"),
});
