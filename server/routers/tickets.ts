import { agentProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { Ticket } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { sendTicketCreatedEmail, sendAgentReplyEmail } from "../email";
import { sendPushToRole } from "../push";

const MessageInputSchema = z.object({
  sender: z.enum(["customer", "support", "system"]),
  senderName: z.string().optional(),
  text: z.string().min(1),
  isInternal: z.boolean().optional(),
});

export const ticketsRouter = router({
  /** List all tickets with optional filters */
  list: agentProcedure
    .input(
      z.object({
        status: z.enum(["open", "pending", "resolved", "closed", "all"]).optional(),
        priority: z.enum(["critical", "high", "medium", "low", "all"]).optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      await connectMongo();
      const filter: Record<string, unknown> = {};
      if (input?.status && input.status !== "all") filter.status = input.status;
      if (input?.priority && input.priority !== "all") filter.priority = input.priority;
      if (input?.search) {
        filter.$or = [
          { subject: { $regex: input.search, $options: "i" } },
          { customer: { $regex: input.search, $options: "i" } },
          { ticketId: { $regex: input.search, $options: "i" } },
        ];
      }
      const tickets = await Ticket.find(filter)
        .sort({ createdAt: -1 })
        .select("-messages")
        .lean();
      return tickets;
    }),

  /** Get a single ticket with all messages */
  getById: agentProcedure
    .input(z.object({ ticketId: z.string() }))
    .query(async ({ input }) => {
      await connectMongo();
      const ticket = await Ticket.findOne({ ticketId: input.ticketId }).lean();
      if (!ticket) throw new TRPCError({ code: "NOT_FOUND", message: "Ticket introuvable" });
      return ticket;
    }),

  /** Create a new ticket */
  create: agentProcedure
    .input(
      z.object({
        subject: z.string().min(1),
        customer: z.string().min(1),
        customerEmail: z.string().email().optional(),
        priority: z.enum(["critical", "high", "medium", "low"]).default("medium"),
        tags: z.array(z.string()).optional(),
        initialMessage: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      // Generate a sequential-style ID
      const count = await Ticket.countDocuments();
      const ticketId = `TKT-${String(count + 1).padStart(3, "0")}`;

      const messages = input.initialMessage
        ? [{ sender: "customer", senderName: input.customer, text: input.initialMessage }]
        : [];

      const ticket = await Ticket.create({
        ticketId,
        subject: input.subject,
        customer: input.customer,
        customerEmail: input.customerEmail,
        priority: input.priority,
        tags: input.tags ?? [],
        messages,
      });

      // Send confirmation email to customer
      if (input.customerEmail) {
        sendTicketCreatedEmail({
          to: input.customerEmail,
          customerName: input.customer,
          ticketId,
          subject: input.subject,
          portalBaseUrl: process.env.VITE_PORTAL_BASE_URL ?? "http://localhost:3000",
        }).catch(console.error);
      }

      sendPushToRole("agent", {
        title: `Nouveau ticket ${ticketId}`,
        body: `${input.customer} — ${input.subject}`,
        url: `/tickets/${ticketId}`,
      }).catch(console.error);

      return ticket;
    }),

  /** Add a message to an existing ticket */
  addMessage: agentProcedure
    .input(
      z.object({
        ticketId: z.string(),
        message: MessageInputSchema,
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const ticket = await Ticket.findOneAndUpdate(
        { ticketId: input.ticketId },
        { $push: { messages: input.message } },
        { new: true }
      ).lean();
      if (!ticket) throw new TRPCError({ code: "NOT_FOUND", message: "Ticket introuvable" });

      // Send email notification to customer when agent replies (non-internal message)
      const isAgentReply =
        input.message.sender === "support" &&
        !input.message.isInternal &&
        (ticket as any).customerEmail;

      if (isAgentReply) {
        sendAgentReplyEmail({
          to: (ticket as any).customerEmail,
          customerName: (ticket as any).customer,
          ticketId: input.ticketId,
          subject: (ticket as any).subject,
          replyText: input.message.text,
          agentName: input.message.senderName ?? "L'équipe support",
          portalBaseUrl: process.env.VITE_PORTAL_BASE_URL ?? "http://localhost:3000",
        }).catch(console.error);
      }

      if (input.message.sender === "customer") {
        sendPushToRole("agent", {
          title: `Nouvelle réponse — ${input.ticketId}`,
          body: `${input.message.senderName ?? "Client"} : ${input.message.text.slice(0, 100)}`,
          url: `/tickets/${input.ticketId}`,
        }).catch(console.error);
      }

      return ticket;
    }),

  /** Update ticket status or priority */
  update: agentProcedure
    .input(
      z.object({
        ticketId: z.string(),
        status: z.enum(["open", "pending", "resolved", "closed"]).optional(),
        priority: z.enum(["critical", "high", "medium", "low"]).optional(),
        assignedTo: z.string().optional(),
        tags: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      const { ticketId, ...updates } = input;
      const updateData: Record<string, unknown> = { ...updates };
      if (updates.status === "resolved") updateData.resolvedAt = new Date();

      const ticket = await Ticket.findOneAndUpdate(
        { ticketId },
        { $set: updateData },
        { new: true }
      ).lean();
      if (!ticket) throw new TRPCError({ code: "NOT_FOUND", message: "Ticket introuvable" });
      return ticket;
    }),

  /** Dashboard metrics */
  metrics: agentProcedure.query(async () => {
    await connectMongo();
    const [open, pending, resolved, critical, total] = await Promise.all([
      Ticket.countDocuments({ status: "open" }),
      Ticket.countDocuments({ status: "pending" }),
      Ticket.countDocuments({ status: "resolved" }),
      Ticket.countDocuments({ priority: "critical" }),
      Ticket.countDocuments(),
    ]);
    return { open, pending, resolved, critical, total };
  }),

  /** Seed demo data if collection is empty */
  seed: agentProcedure.mutation(async () => {
    await connectMongo();
    const count = await Ticket.countDocuments();
    if (count > 0) return { seeded: false, message: "Données déjà présentes" };

    const demoTickets = [
      {
        ticketId: "TKT-001",
        subject: "Impossible de se connecter à mon compte",
        customer: "Marie Dupont",
        customerEmail: "marie.dupont@example.com",
        priority: "high",
        status: "open",
        tags: ["authentification", "urgent"],
        messages: [
          { sender: "customer", senderName: "Marie Dupont", text: "Bonjour, je n'arrive plus à me connecter depuis ce matin. Mon mot de passe ne fonctionne plus.", isInternal: false },
          { sender: "support", senderName: "Agent Support", text: "Bonjour Marie, je vais vous aider. Pouvez-vous essayer de réinitialiser votre mot de passe ?", isInternal: false },
          { sender: "support", senderName: "Agent Support", text: "Note interne : vérifier si le compte a été bloqué après plusieurs tentatives échouées.", isInternal: true },
        ],
      },
      {
        ticketId: "TKT-002",
        subject: "Erreur lors du paiement",
        customer: "Jean Martin",
        customerEmail: "jean.martin@example.com",
        priority: "critical",
        status: "pending",
        tags: ["paiement", "bug"],
        messages: [
          { sender: "customer", senderName: "Jean Martin", text: "J'essaie de payer ma commande mais j'obtiens une erreur 500 à chaque fois.", isInternal: false },
        ],
      },
      {
        ticketId: "TKT-003",
        subject: "Demande de remboursement",
        customer: "Sophie Bernard",
        customerEmail: "sophie.b@example.com",
        priority: "medium",
        status: "open",
        tags: ["remboursement", "facturation"],
        messages: [
          { sender: "customer", senderName: "Sophie Bernard", text: "Je souhaite un remboursement pour ma commande #12345 reçue endommagée.", isInternal: false },
        ],
      },
      {
        ticketId: "TKT-004",
        subject: "Question sur la facturation",
        customer: "Pierre Leroy",
        customerEmail: "pierre.leroy@example.com",
        priority: "low",
        status: "resolved",
        tags: ["facturation"],
        messages: [
          { sender: "customer", senderName: "Pierre Leroy", text: "Pourquoi ma facture de ce mois est plus élevée que d'habitude ?", isInternal: false },
          { sender: "support", senderName: "Agent Support", text: "Bonjour Pierre, la différence est due à votre mise à niveau vers le plan Premium le 15 du mois.", isInternal: false },
        ],
        resolvedAt: new Date(),
      },
      {
        ticketId: "TKT-005",
        subject: "Application mobile plante au démarrage",
        customer: "Lucie Moreau",
        customerEmail: "lucie.m@example.com",
        priority: "high",
        status: "open",
        tags: ["mobile", "bug", "crash"],
        messages: [
          { sender: "customer", senderName: "Lucie Moreau", text: "L'application mobile se ferme immédiatement après l'ouverture depuis la mise à jour 2.3.1.", isInternal: false },
        ],
      },
    ];

    await Ticket.insertMany(demoTickets);
    return { seeded: true, message: `${demoTickets.length} tickets de démonstration créés` };
  }),
});
