import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { ticketsRouter } from "./routers/tickets";
import { knowledgeRouter } from "./routers/knowledge";
import { aiRouter } from "./routers/ai";
import { chatRouter } from "./routers/chat";
import { portalRouter } from "./routers/portal";
import { customerAuthRouter } from "./routers/customerAuth";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  tickets: ticketsRouter,
  knowledge: knowledgeRouter,
  ai: aiRouter,
  chat: chatRouter,
  portal: portalRouter,
  customerAuth: customerAuthRouter,
});

export type AppRouter = typeof appRouter;
