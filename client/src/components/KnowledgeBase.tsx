import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, ChevronRight, Eye } from "lucide-react";
import { useState } from "react";

/**
 * KnowledgeBase Component - TicketStream
 * Design: Warm Professional - Article browser with categories
 * Features: Article search, categories, popular articles, article details
 */
interface Article {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  views: number;
  updated: string;
  content: string;
}

export default function KnowledgeBase() {
  const [selectedArticle, setSelectedArticle] = useState<string | null>("ART-001");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const articles: Article[] = [
    {
      id: "ART-001",
      title: "Comment réinitialiser mon mot de passe",
      category: "Compte",
      excerpt: "Guide étape par étape pour réinitialiser votre mot de passe en toute sécurité.",
      views: 1250,
      updated: "Il y a 2 jours",
      content: `
        # Comment réinitialiser mon mot de passe

        ## Étape 1 : Accédez à la page de connexion
        Allez sur notre site web et cliquez sur "Se connecter".

        ## Étape 2 : Cliquez sur "Mot de passe oublié"
        Sur la page de connexion, vous verrez un lien "Mot de passe oublié ?".

        ## Étape 3 : Entrez votre adresse email
        Saisissez l'adresse email associée à votre compte.

        ## Étape 4 : Vérifiez votre email
        Vous recevrez un email avec un lien de réinitialisation.

        ## Étape 5 : Créez un nouveau mot de passe
        Cliquez sur le lien et créez un nouveau mot de passe sécurisé.

        **Conseil de sécurité :** Utilisez un mot de passe contenant au moins 12 caractères avec des majuscules, minuscules, chiffres et symboles.
      `,
    },
    {
      id: "ART-002",
      title: "Intégration avec les outils tiers",
      category: "Intégration",
      excerpt: "Connectez TicketStream avec vos outils favoris comme Slack, Teams, etc.",
      views: 856,
      updated: "Il y a 5 jours",
      content: "Contenu de l'article sur les intégrations...",
    },
    {
      id: "ART-003",
      title: "Gérer les permissions d'équipe",
      category: "Administration",
      excerpt: "Configurez les rôles et permissions pour les membres de votre équipe.",
      views: 634,
      updated: "Il y a 1 semaine",
      content: "Contenu de l'article sur les permissions...",
    },
    {
      id: "ART-004",
      title: "Créer des modèles de réponse",
      category: "Productivité",
      excerpt: "Gagnez du temps en créant des modèles de réponse personnalisés.",
      views: 512,
      updated: "Il y a 3 jours",
      content: "Contenu de l'article sur les modèles...",
    },
    {
      id: "ART-005",
      title: "Analyser les performances",
      category: "Rapports",
      excerpt: "Consultez les métriques clés et générez des rapports détaillés.",
      views: 421,
      updated: "Il y a 1 jour",
      content: "Contenu de l'article sur les rapports...",
    },
    {
      id: "ART-006",
      title: "Configurer les notifications",
      category: "Compte",
      excerpt: "Personnalisez vos préférences de notification.",
      views: 389,
      updated: "Il y a 4 jours",
      content: "Contenu de l'article sur les notifications...",
    },
  ];

  const categories = [
    "all",
    "Compte",
    "Intégration",
    "Administration",
    "Productivité",
    "Rapports",
  ];

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const currentArticle = articles.find((a) => a.id === selectedArticle);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Base de connaissances</h2>
        <p className="text-gray-600 mt-2">
          Trouvez des réponses à vos questions et explorez notre documentation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Articles List */}
        <div className="lg:col-span-1 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher des articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-sky-100 bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
            />
          </div>

          {/* Categories */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Catégories</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                    selectedCategory === category
                      ? "bg-sky-500 text-white font-medium"
                      : "text-gray-700 hover:bg-sky-50"
                  }`}
                >
                  {category === "all" ? "Tous les articles" : category}
                </button>
              ))}
            </div>
          </Card>

          {/* Articles List */}
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Articles</h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {filteredArticles.map((article) => (
                <div
                  key={article.id}
                  onClick={() => setSelectedArticle(article.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedArticle === article.id
                      ? "bg-sky-50 border border-sky-300 shadow-md"
                      : "hover:bg-gray-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <BookOpen className="w-4 h-4 text-sky-500 flex-shrink-0 mt-1" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">
                        {article.title}
                      </h4>
                      <Badge className="mt-2 bg-sky-100 text-sky-700 text-xs">
                        {article.category}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Article Details */}
        {currentArticle && (
          <div className="lg:col-span-2 space-y-4">
            {/* Article Header */}
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <Badge className="bg-sky-100 text-sky-700 mb-3">{currentArticle.category}</Badge>
                  <h1 className="text-3xl font-bold text-gray-900">{currentArticle.title}</h1>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-4 border-t border-sky-100 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  <span>{currentArticle.views.toLocaleString()} vues</span>
                </div>
                <span>Mis à jour {currentArticle.updated}</span>
              </div>
            </Card>

            {/* Article Content */}
            <Card className="p-6">
              <div className="prose prose-sm max-w-none">
                <div className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {currentArticle.content}
                </div>
              </div>
            </Card>

            {/* Related Articles */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Articles connexes</h3>
              <div className="space-y-3">
                {articles
                  .filter((a) => a.id !== currentArticle.id && a.category === currentArticle.category)
                  .slice(0, 3)
                  .map((article) => (
                    <button
                      key={article.id}
                      onClick={() => setSelectedArticle(article.id)}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-sky-50 transition-colors text-left"
                    >
                      <span className="text-sm font-medium text-gray-900">{article.title}</span>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                  ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
