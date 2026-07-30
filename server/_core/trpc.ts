import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

/** Requires a logged-in agent (support team member). */
export const agentProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.agent) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Connexion agent requise." });
  }
  return next({ ctx: { ...ctx, agent: ctx.agent } });
});

/** Requires a logged-in agent with the "admin" role. */
export const adminProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.agent) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Connexion agent requise." });
  }
  if (ctx.agent.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Réservé aux administrateurs." });
  }
  return next({ ctx: { ...ctx, agent: ctx.agent } });
});
