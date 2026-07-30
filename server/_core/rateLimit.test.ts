import { describe, expect, it } from "vitest";
import { pathIncludesProcedure } from "./rateLimit";
import type { Request } from "express";

function makeReq(path: string): Request {
  return { path } as Request;
}

describe("pathIncludesProcedure", () => {
  it("matches a single procedure call", () => {
    expect(pathIncludesProcedure(makeReq("/api/trpc/agentAuth.login"), "agentAuth.login")).toBe(true);
  });

  it("matches within a batched tRPC call", () => {
    expect(
      pathIncludesProcedure(makeReq("/api/trpc/agentAuth.login,agentAuth.me"), "agentAuth.login")
    ).toBe(true);
  });

  it("does not match a different procedure", () => {
    expect(pathIncludesProcedure(makeReq("/api/trpc/agentAuth.me"), "agentAuth.login")).toBe(false);
  });

  it("does not match a procedure name that is only a substring", () => {
    expect(
      pathIncludesProcedure(makeReq("/api/trpc/agentAuth.loginAttempt"), "agentAuth.login")
    ).toBe(false);
  });

  it("does not cross-match customerAuth.login when checking agentAuth.login", () => {
    expect(
      pathIncludesProcedure(makeReq("/api/trpc/customerAuth.login"), "agentAuth.login")
    ).toBe(false);
  });
});
