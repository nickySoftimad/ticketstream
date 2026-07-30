import { publicProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { connectMongo } from "../mongo";
import { AISuggestion, Ticket } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const aiRouter = router({
  /**
   * Analyse le contenu d'un ticket et génère des suggestions de réponses via LLM.
   * Les suggestions sont persistées dans MongoDB pour le suivi et le feedback.
   */
  generateSuggestions: publicProcedure
    .input(
      z.object({
        ticketId: z.string(),
        subject: z.string(),
        description: z.string(),
        priority: z.enum(["critical", "high", "medium", "low"]).optional(),
        customerName: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();

      // Check if recent suggestions already exist (< 10 min)
      const existing = await AISuggestion.findOne({
        ticketId: input.ticketId,
        generatedAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) },
      }).lean();

      if (existing) {
        return { suggestions: existing.suggestions, cached: true };
      }

      // Build the LLM prompt
      const systemPrompt = `Tu es un assistant IA expert en support client pour TicketStream.
Ton rôle est d'analyser les tickets d'assistance et de proposer des réponses professionnelles, empathiques et efficaces.
Réponds TOUJOURS en JSON valide avec exactement 3 suggestions de réponses.
Chaque suggestion doit être adaptée au contexte et au niveau d'urgence du ticket.
Utilise le français pour toutes les réponses.`;

      const userPrompt = `Analyse ce ticket de support et génère 3 suggestions de réponses :

**Sujet :** ${input.subject}
**Priorité :** ${input.priority ?? "medium"}
**Client :** ${input.customerName ?? "Client"}
**Description :** ${input.description}

Génère exactement 3 suggestions au format JSON suivant :
{
  "suggestions": [
    {
      "title": "Titre court de la suggestion",
      "content": "Texte complet de la réponse à envoyer au client (formel, professionnel, en français)",
      "confidence": 85,
      "category": "Catégorie du problème (ex: Authentification, Facturation, Technique)",
      "timeToResolve": "Temps estimé (ex: 5 min, 30 min, 2h)"
    }
  ]
}

La première suggestion doit être la plus directe et efficace (confiance élevée).
La deuxième doit demander plus d'informations si nécessaire.
La troisième doit proposer une escalade ou solution alternative.`;

      let suggestions: Array<{
        title: string;
        content: string;
        confidence: number;
        category: string;
        timeToResolve: string;
      }> = [];

      try {
        const result = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: { type: "json_object" },
          max_tokens: 2000,
        });

        const content = result.choices[0]?.message?.content;
        if (typeof content === "string") {
          const parsed = JSON.parse(content);
          suggestions = parsed.suggestions ?? [];
        }
      } catch (err) {
        console.error("[AI] LLM invocation failed:", err);
        // Fallback: suggestions génériques si le LLM échoue
        suggestions = [
          {
            title: "Réponse standard",
            content: `Bonjour ${input.customerName ?? ""},\n\nMerci de nous avoir contactés. Nous avons bien reçu votre demande concernant "${input.subject}" et nous traitons votre ticket en priorité.\n\nNous reviendrons vers vous dans les plus brefs délais.\n\nCordialement,\nÉquipe Support TicketStream`,
            confidence: 70,
            category: "Général",
            timeToResolve: "1h",
          },
          {
            title: "Demande d'informations",
            content: `Bonjour ${input.customerName ?? ""},\n\nAfin de mieux vous aider, pourriez-vous nous fournir des informations supplémentaires ?\n\n- Depuis quand rencontrez-vous ce problème ?\n- Avez-vous effectué des modifications récentes ?\n- Pouvez-vous nous fournir des captures d'écran ?\n\nMerci d'avance.\n\nCordialement,\nÉquipe Support TicketStream`,
            confidence: 60,
            category: "Général",
            timeToResolve: "30 min",
          },
          {
            title: "Escalade technique",
            content: `Bonjour ${input.customerName ?? ""},\n\nVotre demande nécessite l'intervention de notre équipe technique spécialisée. J'ai escaladé votre ticket avec priorité ${input.priority ?? "normale"}.\n\nVous serez contacté(e) sous 2 heures.\n\nCordialement,\nÉquipe Support TicketStream`,
            confidence: 55,
            category: "Technique",
            timeToResolve: "2h",
          },
        ];
      }

      // Persist suggestions in MongoDB
      await AISuggestion.findOneAndUpdate(
        { ticketId: input.ticketId },
        {
          ticketId: input.ticketId,
          suggestions,
          generatedAt: new Date(),
        },
        { upsert: true, new: true }
      );

      return { suggestions, cached: false };
    }),

  /** Record feedback on a suggestion (helpful / not helpful) */
  recordFeedback: publicProcedure
    .input(
      z.object({
        ticketId: z.string(),
        suggestionIndex: z.number(),
        helpful: z.boolean(),
        used: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await connectMongo();
      await AISuggestion.findOneAndUpdate(
        { ticketId: input.ticketId },
        {
          $push: {
            feedback: {
              suggestionIndex: input.suggestionIndex,
              helpful: input.helpful,
              usedAt: input.used ? new Date() : undefined,
            },
          },
        }
      );
      return { success: true };
    }),

  /** Get cached suggestions for a ticket */
  getSuggestions: publicProcedure
    .input(z.object({ ticketId: z.string() }))
    .query(async ({ input }) => {
      await connectMongo();
      const doc = await AISuggestion.findOne({ ticketId: input.ticketId })
        .sort({ generatedAt: -1 })
        .lean();
      return doc ?? null;
    }),
});
