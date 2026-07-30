import { adminProcedure, agentProcedure, publicProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { AgentAccount } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "ticketstream-agent-secret";
export const AGENT_COOKIE_NAME = "ts_agent";

function signToken(payload: { id: string; email: string; name: string; role: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
};

export type AgentSession = { id: string; email: string; name: string; role: string };

export function verifyAgentToken(token: string | undefined): AgentSession | null {
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as AgentSession;
  } catch {
    return null;
  }
}

export const agentAuthRouter = router({
  /** Create a new agent account — admin only. Use the seed script to create the first admin. */
  register: adminProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
        role: z.enum(["agent", "admin"]).default("agent"),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();

      const existing = await AgentAccount.findOne({ email: input.email.toLowerCase() });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Un compte agent avec cet email existe déjà.",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const account = await AgentAccount.create({
        email: input.email.toLowerCase(),
        name: input.name,
        passwordHash,
        role: input.role,
      });

      return { id: account._id.toString(), email: account.email, name: account.name, role: account.role };
    }),

  /** Login with email + password */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await connectMongo();

      const account = await AgentAccount.findOne({ email: input.email.toLowerCase() });
      if (!account) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Email ou mot de passe incorrect." });
      }

      const valid = await bcrypt.compare(input.password, account.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Email ou mot de passe incorrect." });
      }

      await AgentAccount.findByIdAndUpdate(account._id, { lastLoginAt: new Date() });

      const token = signToken({
        id: account._id.toString(),
        email: account.email,
        name: account.name,
        role: account.role,
      });

      ctx.res.cookie(AGENT_COOKIE_NAME, token, cookieOptions);

      return { id: account._id.toString(), email: account.email, name: account.name, role: account.role };
    }),

  /** Logout — clear cookie */
  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(AGENT_COOKIE_NAME, cookieOptions);
    return { success: true };
  }),

  /** Get current agent session from cookie */
  me: publicProcedure.query(({ ctx }) => {
    const token = ctx.req.cookies?.[AGENT_COOKIE_NAME];
    return verifyAgentToken(token);
  }),

  /** List all agent accounts — admin only. */
  list: adminProcedure.query(async () => {
    await connectMongo();
    return AgentAccount.find()
      .select("-passwordHash")
      .sort({ createdAt: 1 })
      .lean();
  }),

  /** Remove an agent account — admin only. */
  remove: adminProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      if (input.id === ctx.agent.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Vous ne pouvez pas supprimer votre propre compte.",
        });
      }
      await connectMongo();
      await AgentAccount.findByIdAndDelete(input.id);
      return { success: true };
    }),
});
