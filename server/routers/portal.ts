import { publicProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { Ticket, KnowledgeArticle, ChatSession } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { sendTicketCreatedEmail, sendAgentReplyEmail } from "../email";
import { sendPushToRole } from "../push";

/**
 * Portal router — public procedures for the customer-facing portal.
 * No authentication required; customers identify via email + ticketId token.
 */
export const portalRouter = router({
  // ── Ticket submission ──────────────────────────────────────────────────────

  /** Submit a new support ticket from the customer portal */
  submitTicket: publicProcedure
    .input(
      z.object({
        name: z.string().min(1, "Nom requis"),
        email: z.string().email("Email invalide"),
        subject: z.string().min(3, "Sujet trop court"),
        category: z.enum([
          "Authentification",
          "Facturation",
          "Technique",
          "Général",
          "Remboursement",
          "Autre",
        ]),
        priority: z.enum(["low", "medium", "high"]).default("medium"),
        description: z.string().min(10, "Description trop courte"),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const count = await Ticket.countDocuments();
      const ticketId = `TKT-${String(count + 1).padStart(3, "0")}`;

      const ticket = await Ticket.create({
        ticketId,
        subject: input.subject,
        customer: input.name,
        customerEmail: input.email,
        priority: input.priority,
        status: "open",
        tags: [input.category],
        messages: [
          {
            sender: "customer",
            senderName: input.name,
            text: input.description,
            isInternal: false,
          },
        ],
      });

      // Send confirmation email to customer (non-blocking)
      const baseUrl = process.env.VITE_PORTAL_BASE_URL ?? "http://localhost:3000";
      sendTicketCreatedEmail({
        to: input.email,
        customerName: input.name,
        ticketId: ticket.ticketId,
        subject: ticket.subject,
        portalBaseUrl: baseUrl,
      }).catch(console.error);

      sendPushToRole("agent", {
        title: `Nouveau ticket ${ticket.ticketId}`,
        body: `${input.name} — ${input.subject}`,
        url: `/tickets/${ticket.ticketId}`,
      }).catch(console.error);

      return {
        ticketId: ticket.ticketId,
        subject: ticket.subject,
        status: ticket.status,
        createdAt: ticket.createdAt,
      };
    }),

  // ── Ticket tracking ────────────────────────────────────────────────────────

  /** Get all tickets for a given customer email */
  getMyTickets: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .query(async ({ input }) => {
      await connectMongo();
      const tickets = await Ticket.find({ customerEmail: input.email })
        .sort({ createdAt: -1 })
        .select("-messages")
        .lean();
      return tickets;
    }),

  /** Get a single ticket by ID (customer view — hides internal notes) */
  getTicketById: publicProcedure
    .input(
      z.object({
        ticketId: z.string(),
        email: z.string().email(),
      })
    )
    .query(async ({ input }) => {
      await connectMongo();
      const ticket = await Ticket.findOne({
        ticketId: input.ticketId,
        customerEmail: input.email,
      }).lean();

      if (!ticket)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Ticket introuvable ou accès non autorisé",
        });

      // Filter out internal notes for customer view
      return {
        ...ticket,
        messages: (ticket.messages ?? []).filter((m: any) => !m.isInternal),
      };
    }),

  /** Customer replies to an existing ticket */
  replyToTicket: publicProcedure
    .input(
      z.object({
        ticketId: z.string(),
        email: z.string().email(),
        text: z.string().min(1),
        senderName: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const ticket = await Ticket.findOneAndUpdate(
        { ticketId: input.ticketId, customerEmail: input.email },
        {
          $push: {
            messages: {
              sender: "customer",
              senderName: input.senderName,
              text: input.text,
              isInternal: false,
            },
          },
          $set: { status: "open" }, // Re-open if resolved
        },
        { new: true }
      ).lean();

      if (!ticket)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Ticket introuvable ou accès non autorisé",
        });

      sendPushToRole("agent", {
        title: `Nouvelle réponse — ${input.ticketId}`,
        body: `${input.senderName} : ${input.text.slice(0, 100)}`,
        url: `/tickets/${input.ticketId}`,
      }).catch(console.error);

      return { success: true };
    }),

  /** Rate the support experience after ticket resolution */
  rateTicket: publicProcedure
    .input(
      z.object({
        ticketId: z.string(),
        email: z.string().email(),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const ticket = await Ticket.findOneAndUpdate(
        { ticketId: input.ticketId, customerEmail: input.email },
        {
          $set: {
            "satisfaction.rating": input.rating,
            "satisfaction.comment": input.comment ?? "",
            "satisfaction.ratedAt": new Date(),
          },
        },
        { new: true }
      ).lean();

      if (!ticket)
        throw new TRPCError({ code: "NOT_FOUND", message: "Ticket introuvable" });

      return { success: true };
    }),

  // ── Knowledge base (public) ────────────────────────────────────────────────

  /** List published articles for the public knowledge base */
  listArticles: publicProcedure
    .input(
      z.object({
        search: z.string().optional(),
        category: z.string().optional(),
      }).optional().nullable()
    )
    .query(async ({ input }) => {
      await connectMongo();
      const filter: Record<string, unknown> = { published: true };
      if (input?.category && input.category !== "all")
        filter.category = input.category;
      if (input?.search) {
        filter.$or = [
          { title: { $regex: input.search, $options: "i" } },
          { excerpt: { $regex: input.search, $options: "i" } },
          { content: { $regex: input.search, $options: "i" } },
        ];
      }
      return KnowledgeArticle.find(filter).sort({ views: -1 }).lean();
    }),

  /** Get a single article and increment its view count */
  getArticle: publicProcedure
    .input(z.object({ articleId: z.string() }))
    .query(async ({ input }) => {
      await connectMongo();
      const article = await KnowledgeArticle.findOneAndUpdate(
        { articleId: input.articleId, published: true },
        { $inc: { views: 1 } },
        { new: true }
      ).lean();
      if (!article)
        throw new TRPCError({ code: "NOT_FOUND", message: "Article introuvable" });
      return article;
    }),

  // ── Live chat widget ───────────────────────────────────────────────────────

  /** Start or resume a chat session */
  startChat: publicProcedure
    .input(
      z.object({
        customerName: z.string().min(1),
        customerEmail: z.string().email(),
        initialMessage: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();

      // Check for existing active session for this email
      const existing = await ChatSession.findOne({
        customerEmail: input.customerEmail,
        status: { $in: ["active", "waiting"] },
      }).lean();

      if (existing) {
        return { sessionId: (existing as any).sessionId, resumed: true };
      }

      const count = await ChatSession.countDocuments();
      const sessionId = `CHAT-${String(count + 1).padStart(3, "0")}`;

      await ChatSession.create({
        sessionId,
        customer: input.customerName,
        customerEmail: input.customerEmail,
        status: "waiting",
        messages: [
          {
            sender: "customer",
            senderName: input.customerName,
            text: input.initialMessage,
            isInternal: false,
          },
        ],
      });

      return { sessionId, resumed: false };
    }),

  /** Get chat session messages */
  getChatSession: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        email: z.string().email(),
      })
    )
    .query(async ({ input }) => {
      await connectMongo();
      const session = await ChatSession.findOne({
        sessionId: input.sessionId,
        customerEmail: input.email,
      }).lean();

      if (!session)
        throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });

      return session;
    }),

  /** Send a message in a chat session */
  sendChatMessage: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        email: z.string().email(),
        senderName: z.string(),
        text: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const session = await ChatSession.findOneAndUpdate(
        { sessionId: input.sessionId, customerEmail: input.email },
        {
          $push: {
            messages: {
              sender: "customer",
              senderName: input.senderName,
              text: input.text,
              isInternal: false,
            },
          },
        },
        { new: true }
      ).lean();

      if (!session)
        throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });

      return { success: true };
    }),
});
