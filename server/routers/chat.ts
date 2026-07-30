import { publicProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { ChatSession } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const chatRouter = router({
  /** List all chat sessions */
  list: publicProcedure
    .input(
      z.object({
        status: z.enum(["active", "waiting", "closed", "all"]).optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      await connectMongo();
      const filter: Record<string, unknown> = {};
      if (input?.status && input.status !== "all") filter.status = input.status;
      return ChatSession.find(filter)
        .sort({ updatedAt: -1 })
        .select("-messages")
        .lean();
    }),

  /** Get a single chat session with messages */
  getById: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      await connectMongo();
      const session = await ChatSession.findOne({ sessionId: input.sessionId }).lean();
      if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
      return session;
    }),

  /** Send a message in a chat session */
  sendMessage: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
        sender: z.enum(["customer", "support"]),
        text: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const session = await ChatSession.findOneAndUpdate(
        { sessionId: input.sessionId },
        {
          $push: { messages: { sender: input.sender, text: input.text } },
          $set: { status: "active" },
        },
        { new: true }
      ).lean();
      if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
      return session;
    }),

  /** Close a chat session */
  close: publicProcedure
    .input(z.object({ sessionId: z.string() }))
    .mutation(async ({ input }) => {
      await connectMongo();
      const session = await ChatSession.findOneAndUpdate(
        { sessionId: input.sessionId },
        { $set: { status: "closed", closedAt: new Date() } },
        { new: true }
      ).lean();
      if (!session) throw new TRPCError({ code: "NOT_FOUND", message: "Session introuvable" });
      return session;
    }),

  /** Seed demo chat sessions */
  seed: publicProcedure.mutation(async () => {
    await connectMongo();
    const count = await ChatSession.countDocuments();
    if (count > 0) return { seeded: false };

    const sessions = [
      {
        sessionId: "CHAT-001",
        customerName: "Alice Fontaine",
        status: "active",
        messages: [
          { sender: "customer", text: "Bonjour, j'ai besoin d'aide pour configurer mon compte." },
          { sender: "support", text: "Bonjour Alice ! Je suis là pour vous aider. Quelle est votre question ?" },
          { sender: "customer", text: "Je n'arrive pas à trouver les paramètres de notification." },
        ],
      },
      {
        sessionId: "CHAT-002",
        customerName: "Robert Blanc",
        status: "waiting",
        messages: [
          { sender: "customer", text: "Bonjour, ma facture semble incorrecte ce mois-ci." },
        ],
      },
      {
        sessionId: "CHAT-003",
        customerName: "Emma Petit",
        status: "active",
        messages: [
          { sender: "customer", text: "L'application ne se charge pas sur mon téléphone." },
          { sender: "support", text: "Bonjour Emma, pouvez-vous préciser votre modèle de téléphone et la version de l'app ?" },
        ],
      },
      {
        sessionId: "CHAT-004",
        customerName: "Thomas Girard",
        status: "closed",
        messages: [
          { sender: "customer", text: "Comment exporter mes données ?" },
          { sender: "support", text: "Allez dans Paramètres > Données > Exporter. Le fichier CSV sera téléchargé automatiquement." },
          { sender: "customer", text: "Parfait, merci !" },
        ],
        closedAt: new Date(),
      },
    ];

    await ChatSession.insertMany(sessions);
    return { seeded: true };
  }),
});
