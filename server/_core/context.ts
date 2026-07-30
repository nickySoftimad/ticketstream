import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { AGENT_COOKIE_NAME, verifyAgentToken, type AgentSession } from "../routers/agentAuth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  agent: AgentSession | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  const agent = verifyAgentToken(opts.req.cookies?.[AGENT_COOKIE_NAME]);

  return {
    req: opts.req,
    res: opts.res,
    agent,
  };
}
