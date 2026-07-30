import { publicProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { CustomerAccount, Ticket } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "ticketstream-customer-secret";
const COOKIE_NAME = "ts_customer";

function signToken(payload: { id: string; email: string; name: string }) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export const customerAuthRouter = router({
  /** Register a new customer account */
  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await connectMongo();

      const existing = await CustomerAccount.findOne({ email: input.email.toLowerCase() });
      if (existing) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Un compte avec cet email existe déjà.",
        });
      }

      const passwordHash = await bcrypt.hash(input.password, 12);
      const account = await CustomerAccount.create({
        email: input.email.toLowerCase(),
        name: input.name,
        passwordHash,
        lastLoginAt: new Date(),
      });

      const token = signToken({
        id: account._id.toString(),
        email: account.email,
        name: account.name,
      });

      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      return {
        id: account._id.toString(),
        email: account.email,
        name: account.name,
      };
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

      const account = await CustomerAccount.findOne({ email: input.email.toLowerCase() });
      if (!account) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Email ou mot de passe incorrect." });
      }

      const valid = await bcrypt.compare(input.password, account.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Email ou mot de passe incorrect." });
      }

      await CustomerAccount.findByIdAndUpdate(account._id, { lastLoginAt: new Date() });

      const token = signToken({
        id: account._id.toString(),
        email: account.email,
        name: account.name,
      });

      ctx.res.cookie(COOKIE_NAME, token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      return {
        id: account._id.toString(),
        email: account.email,
        name: account.name,
      };
    }),

  /** Logout — clear cookie */
  logout: publicProcedure.mutation(({ ctx }) => {
    ctx.res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
    });
    return { success: true };
  }),

  /** Get current customer session from cookie */
  me: publicProcedure.query(({ ctx }) => {
    const token = ctx.req.cookies?.[COOKIE_NAME];
    if (!token) return null;
    try {
      const payload = jwt.verify(token, JWT_SECRET) as {
        id: string;
        email: string;
        name: string;
      };
      return { id: payload.id, email: payload.email, name: payload.name };
    } catch {
      return null;
    }
  }),

  /** Get all tickets for the logged-in customer */
  myTickets: publicProcedure.query(async ({ ctx }) => {
    const token = ctx.req.cookies?.[COOKIE_NAME];
    if (!token) throw new TRPCError({ code: "UNAUTHORIZED", message: "Non connecté." });

    let payload: { id: string; email: string; name: string };
    try {
      payload = jwt.verify(token, JWT_SECRET) as typeof payload;
    } catch {
      throw new TRPCError({ code: "UNAUTHORIZED", message: "Session expirée." });
    }

    await connectMongo();
    const tickets = await Ticket.find({ customerEmail: payload.email })
      .select("ticketId subject status priority createdAt messages")
      .sort({ createdAt: -1 })
      .lean();

    return tickets;
  }),
});
