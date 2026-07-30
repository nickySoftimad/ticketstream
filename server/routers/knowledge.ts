import { publicProcedure, router } from "../_core/trpc";
import { connectMongo } from "../mongo";
import { KnowledgeArticle } from "../models";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

export const knowledgeRouter = router({
  /** List articles with optional category/search filter */
  list: publicProcedure
    .input(
      z.object({
        category: z.string().optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      await connectMongo();
      const filter: Record<string, unknown> = { published: true };
      if (input?.category && input.category !== "all") filter.category = input.category;
      if (input?.search) {
        filter.$or = [
          { title: { $regex: input.search, $options: "i" } },
          { excerpt: { $regex: input.search, $options: "i" } },
          { content: { $regex: input.search, $options: "i" } },
        ];
      }
      return KnowledgeArticle.find(filter).sort({ views: -1 }).lean();
    }),

  /** Get single article and increment view count */
  getById: publicProcedure
    .input(z.object({ articleId: z.string() }))
    .query(async ({ input }) => {
      await connectMongo();
      const article = await KnowledgeArticle.findOneAndUpdate(
        { articleId: input.articleId },
        { $inc: { views: 1 } },
        { new: true }
      ).lean();
      if (!article) throw new TRPCError({ code: "NOT_FOUND", message: "Article introuvable" });
      return article;
    }),

  /** Seed demo articles */
  seed: publicProcedure.mutation(async () => {
    await connectMongo();
    const count = await KnowledgeArticle.countDocuments();
    if (count > 0) return { seeded: false };

    const articles = [
      {
        articleId: "ART-001",
        title: "Comment réinitialiser votre mot de passe",
        category: "Authentification",
        excerpt: "Guide étape par étape pour réinitialiser votre mot de passe en toute sécurité.",
        content: "Pour réinitialiser votre mot de passe, accédez à la page de connexion et cliquez sur 'Mot de passe oublié'. Entrez votre adresse email et suivez les instructions envoyées par email.",
        views: 1240,
        published: true,
      },
      {
        articleId: "ART-002",
        title: "Résoudre les problèmes de paiement",
        category: "Facturation",
        excerpt: "Solutions aux erreurs de paiement les plus courantes.",
        content: "Si votre paiement échoue, vérifiez que votre carte est valide, que les fonds sont suffisants et que votre banque n'a pas bloqué la transaction.",
        views: 890,
        published: true,
      },
      {
        articleId: "ART-003",
        title: "Guide de démarrage rapide",
        category: "Général",
        excerpt: "Tout ce dont vous avez besoin pour commencer à utiliser TicketStream.",
        content: "Bienvenue sur TicketStream ! Ce guide vous explique comment créer votre premier ticket, naviguer dans le tableau de bord et utiliser le chat en direct.",
        views: 2100,
        published: true,
      },
      {
        articleId: "ART-004",
        title: "Intégration API REST",
        category: "Développeurs",
        excerpt: "Documentation complète pour intégrer TicketStream dans vos applications.",
        content: "L'API TicketStream utilise REST avec JSON. Authentifiez-vous avec un Bearer token et utilisez les endpoints /api/v1/tickets pour gérer vos tickets.",
        views: 560,
        published: true,
      },
      {
        articleId: "ART-005",
        title: "Gestion des notifications",
        category: "Paramètres",
        excerpt: "Personnalisez vos alertes email et notifications push.",
        content: "Accédez à Paramètres > Notifications pour configurer les alertes de nouveaux tickets, les mises à jour de statut et les rappels d'escalade.",
        views: 430,
        published: true,
      },
      {
        articleId: "ART-006",
        title: "Politique de remboursement",
        category: "Facturation",
        excerpt: "Conditions et procédures pour les demandes de remboursement.",
        content: "Les remboursements sont traités sous 5 à 10 jours ouvrables. Contactez le support avec votre numéro de commande et la raison de la demande.",
        views: 720,
        published: true,
      },
    ];

    await KnowledgeArticle.insertMany(articles);
    return { seeded: true };
  }),
});
