import { useState } from "react";
import TicketStreamLayout from "@/components/TicketStreamLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, Eye, ChevronRight, FileText } from "lucide-react";

export default function KnowledgePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);

  const queryInput = {
    ...(search ? { search } : {}),
    ...(category !== "all" ? { category } : {}),
  };

  const { data: articles, isLoading } = trpc.knowledge.list.useQuery(queryInput);

  const { data: article } = trpc.knowledge.getById.useQuery(
    { articleId: selectedArticleId! },
    { enabled: !!selectedArticleId }
  );

  const categories = ["all", ...Array.from(new Set((articles ?? []).map((a: any) => a.category)))];

  return (
    <TicketStreamLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-sky-500" />
            Base de connaissances
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {articles?.length ?? 0} article(s) disponible(s)
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-lg">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Rechercher un article..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
          />
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                category === cat
                  ? "bg-sky-500 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {cat === "all" ? "Toutes les catégories" : cat}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Articles Grid */}
          <div className="xl:col-span-2">
            {isLoading ? (
              <div className="text-center py-12 text-slate-400">Chargement...</div>
            ) : !articles?.length ? (
              <Card className="p-12 text-center">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">Aucun article trouvé</p>
                <p className="text-slate-400 text-sm mt-1">Essayez de modifier votre recherche</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {articles.map((art: any) => (
                  <Card
                    key={art.articleId}
                    onClick={() => setSelectedArticleId(art.articleId)}
                    className={`p-5 cursor-pointer hover:shadow-md transition-all ${
                      selectedArticleId === art.articleId ? "border-sky-300 bg-sky-50" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge className="bg-sky-100 text-sky-700 text-xs">{art.category}</Badge>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Eye className="w-3 h-3" /> {art.views}
                      </div>
                    </div>
                    <h3 className="font-semibold text-slate-800 text-sm mb-2 leading-snug">{art.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{art.excerpt}</p>
                    <div className="flex items-center text-xs text-sky-600 font-medium">
                      Lire l'article <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Article Detail */}
          <div>
            {article ? (
              <Card className="p-5 sticky top-4">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className="bg-sky-100 text-sky-700 text-xs">{article.category}</Badge>
                  <div className="flex items-center gap-1 text-xs text-slate-400 ml-auto">
                    <Eye className="w-3 h-3" /> {article.views} vues
                  </div>
                </div>
                <h2 className="font-bold text-slate-900 text-base mb-3">{article.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{article.content}</p>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
                  Mis à jour le {new Date(article.updatedAt).toLocaleDateString("fr-FR")}
                </div>
              </Card>
            ) : (
              <Card className="p-8 text-center bg-slate-50 border-dashed">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Sélectionnez un article pour le lire</p>
              </Card>
            )}
          </div>
        </div>
      </div>
    </TicketStreamLayout>
  );
}
