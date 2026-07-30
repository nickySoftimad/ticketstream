import { systemRouter } from "./_core/systemRouter";
import { router } from "./_core/trpc";
import { ticketsRouter } from "./routers/tickets";
import { knowledgeRouter } from "./routers/knowledge";
import { aiRouter } from "./routers/ai";
import { chatRouter } from "./routers/chat";
import { portalRouter } from "./routers/portal";
import { customerAuthRouter } from "./routers/customerAuth";
import { agentAuthRouter } from "./routers/agentAuth";
import { pushRouter } from "./routers/push";

export const appRouter = router({
  system: systemRouter,

  tickets: ticketsRouter,
  knowledge: knowledgeRouter,
  ai: aiRouter,
  chat: chatRouter,
  portal: portalRouter,
  customerAuth: customerAuthRouter,
  agentAuth: agentAuthRouter,
  push: pushRouter,
});

export type AppRouter = typeof appRouter;
