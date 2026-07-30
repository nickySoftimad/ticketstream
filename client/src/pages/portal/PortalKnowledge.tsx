import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  Search,
  BookOpen,
  Eye,
  ChevronRight,
  Tag,
  HeadphonesIcon,
  ArrowUpRight,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const ALL_CATEGORIES = ["all", "Authentification", "Facturation", "Technique", "Remboursement", "Général", "Autre"];

const categoryColors: Record<string, string> = {
  Authentification: "bg-blue-50 text-blue-700 border-blue-200",
  Facturation: "bg-orange-50 text-orange-700 border-orange-200",
  Technique: "bg-purple-50 text-purple-700 border-purple-200",
  Remboursement: "bg-green-50 text-green-700 border-green-200",
  Général: "bg-sky-50 text-sky-700 border-sky-200",
  Autre: "bg-gray-50 text-gray-600 border-gray-200",
};

export default function PortalKnowledge() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] ?? "");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const [selectedArticle, setSelectedArticle] = useState<string | null>(null);

  const queryInput: Record<string, string> = {};
  if (search) queryInput.search = search;
  if (category !== "all") queryInput.category = category;

  const { data: articles, isLoading } = trpc.portal.listArticles.useQuery(
    queryInput,
    { staleTime: 30_000 }
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/support">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div className="flex items-center gap-2">
            <HeadphonesIcon className="w-5 h-5 text-sky-500" />
            <span className="font-semibold text-gray-800">Base de connaissances</span>
          </div>
          <Link href="/support/new" className="ml-auto">
            <Button size="sm" variant="outline">
              Contacter le support
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Search + filters */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Rechercher dans les articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                  category === cat
                    ? "bg-sky-500 text-white border-sky-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-sky-300 hover:text-sky-600"
                }`}
              >
                {cat === "all" ? "Tous les articles" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid or detail */}
        {selectedArticle ? (
          <ArticleDetail
            articleId={selectedArticle}
            onBack={() => setSelectedArticle(null)}
          />
        ) : (
          <>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-36 bg-white rounded-xl border border-gray-100 animate-pulse" />
                ))}
              </div>
            ) : articles && articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {articles.map((a: any) => (
                  <div
                    key={a.articleId}
                    onClick={() => setSelectedArticle(a.articleId)}
                    className="bg-white rounded-xl border border-gray-100 p-5 cursor-pointer hover:border-sky-200 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                          categoryColors[a.category] ?? categoryColors["Autre"]
                        }`}
                      >
                        {a.category}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-gray-300 group-hover:text-sky-500 transition-colors shrink-0" />
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-2 leading-snug group-hover:text-sky-700 transition-colors">
                      {a.title}
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-3">{a.excerpt}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {a.views} vues
                      </span>
                      <span>•</span>
                      <span>{format(new Date(a.updatedAt), "d MMM yyyy", { locale: fr })}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">Aucun article trouvé.</p>
                <Link href="/support/new">
                  <Button className="bg-sky-500 hover:bg-sky-600">Contacter le support</Button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ArticleDetail({ articleId, onBack }: { articleId: string; onBack: () => void }) {
  const { data: article, isLoading } = trpc.portal.getArticle.useQuery(
    { articleId },
    { staleTime: 60_000 }
  );

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-8 animate-pulse space-y-4">
        <div className="h-8 bg-gray-100 rounded w-2/3" />
        <div className="h-4 bg-gray-100 rounded w-1/4" />
        <div className="space-y-3 mt-6">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-4 bg-gray-100 rounded" />)}
        </div>
      </div>
    );
  }

  if (!article) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-sky-600 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour aux articles
      </button>

      <div className="mb-2">
        <span
          className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
            categoryColors[(article as any).category] ?? categoryColors["Autre"]
          }`}
        >
          {(article as any).category}
        </span>
      </div>

      <h1 className="text-2xl font-bold text-gray-800 mb-2">{(article as any).title}</h1>

      <div className="flex items-center gap-4 text-sm text-gray-400 mb-8 pb-6 border-b border-gray-100">
        <span className="flex items-center gap-1">
          <Eye className="w-4 h-4" />
          {(article as any).views} vues
        </span>
        <span>•</span>
        <span>
          Mis à jour le{" "}
          {format(new Date((article as any).updatedAt), "d MMMM yyyy", { locale: fr })}
        </span>
      </div>

      {/* Article content rendered as plain text with paragraph breaks */}
      <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed">
        {((article as any).content ?? "").split("\n\n").map((para: string, i: number) => (
          <p key={i} className="mb-4">{para}</p>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-10 p-5 bg-sky-50 rounded-xl border border-sky-100 flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-sky-800 text-sm">Cet article ne répond pas à votre question ?</p>
          <p className="text-xs text-sky-600 mt-0.5">Notre équipe est disponible pour vous aider.</p>
        </div>
        <Link href="/support/new">
          <Button size="sm" className="bg-sky-500 hover:bg-sky-600 shrink-0">
            Contacter le support
          </Button>
        </Link>
      </div>
    </div>
  );
}
