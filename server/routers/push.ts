import { agentProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { PushSubscription } from "../models";
import { z } from "zod";

const SubscriptionInputSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
  role: z.enum(["agent", "customer"]).default("agent"),
});

export const pushRouter = router({
  /** Public VAPID key so the client can subscribe. */
  publicKey: agentProcedure.query(() => {
    return { publicKey: process.env.VAPID_PUBLIC_KEY ?? null };
  }),

  /** Register (or update) a browser push subscription. */
  subscribe: agentProcedure
    .input(SubscriptionInputSchema)
    .mutation(async ({ input }) => {
      await connectMongo();
      await PushSubscription.findOneAndUpdate(
        { endpoint: input.endpoint },
        { $set: { keys: input.keys, role: input.role } },
        { upsert: true }
      );
      return { success: true } as const;
    }),

  /** Remove a browser push subscription. */
  unsubscribe: agentProcedure
    .input(z.object({ endpoint: z.string().url() }))
    .mutation(async ({ input }) => {
      await connectMongo();
      await PushSubscription.deleteOne({ endpoint: input.endpoint });
      return { success: true } as const;
    }),
});
