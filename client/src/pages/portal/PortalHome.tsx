import { useState } from "react";
import { Link } from "wouter";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { LogIn, UserCircle, LogOut } from "lucide-react";
import {
  TicketIcon,
  MessageCircle,
  BookOpen,
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  Zap,
  Shield,
  HeadphonesIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";

const categories = [
  { label: "Authentification", icon: Shield, color: "bg-blue-50 text-blue-600 border-blue-100" },
  { label: "Facturation", icon: Zap, color: "bg-orange-50 text-orange-600 border-orange-100" },
  { label: "Technique", icon: TicketIcon, color: "bg-purple-50 text-purple-600 border-purple-100" },
  { label: "Remboursement", icon: CheckCircle2, color: "bg-green-50 text-green-600 border-green-100" },
  { label: "Général", icon: HeadphonesIcon, color: "bg-sky-50 text-sky-600 border-sky-100" },
  { label: "Autre", icon: MessageCircle, color: "bg-gray-50 text-gray-600 border-gray-100" },
];

export default function PortalHome() {
  const [search, setSearch] = useState("");
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const { data: articles } = trpc.portal.listArticles.useQuery(
    search ? { search } : {},
    { staleTime: 30_000 }
  );

  return (
    <div className="min-h-screen bg-white">
      {/* ── Top nav bar ── */}
      <div className="bg-white border-b border-slate-100 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HeadphonesIcon className="w-5 h-5 text-sky-500" />
          <span className="font-bold text-slate-800 text-sm">TicketStream Support</span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated && customer ? (
            <>
              <Link href="/support/tickets">
                <button className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-sky-600 transition-colors">
                  <UserCircle className="w-4 h-4" />
                  {customer.name}
                </button>
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-500 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </button>
            </>
          ) : (
            <Link href="/support/auth">
              <button className="flex items-center gap-1.5 text-sm text-sky-600 font-medium hover:text-sky-700 transition-colors">
                <LogIn className="w-4 h-4" />
                Connexion
              </button>
            </Link>
          )}
        </div>
      </div>

      {/* ── Hero ── */}
      <div className="bg-gradient-to-br from-sky-500 via-sky-600 to-sky-700 text-white">
        <div className="max-w-4xl mx-auto px-6 py-16 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <HeadphonesIcon className="w-4 h-4" />
            Centre d'assistance TicketStream
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">
            Comment pouvons-nous<br />vous aider ?
          </h1>
          <p className="text-sky-100 text-lg mb-8">
            Trouvez des réponses dans notre base de connaissances ou contactez notre équipe.
          </p>

          {/* Search bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un article, une question..."
              className="pl-12 pr-4 py-3 h-12 text-gray-900 rounded-xl border-0 shadow-lg focus-visible:ring-2 focus-visible:ring-white"
            />
          </div>
        </div>
      </div>

      {/* ── Search results ── */}
      {search && (
        <div className="max-w-4xl mx-auto px-6 py-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Résultats pour « {search} »
          </h2>
          {articles && articles.length > 0 ? (
            <div className="space-y-3">
              {articles.map((a: any) => (
                <Link key={a.articleId} href={`/support/knowledge/${a.articleId}`}>
                  <div className="flex items-start gap-3 p-4 rounded-xl border border-gray-100 hover:border-sky-200 hover:bg-sky-50/50 transition-all cursor-pointer">
                    <BookOpen className="w-5 h-5 text-sky-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium text-gray-800">{a.title}</p>
                      <p className="text-sm text-gray-500 mt-0.5">{a.excerpt}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 ml-auto mt-0.5 shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-500">
              <p>Aucun article trouvé. Essayez de soumettre un ticket.</p>
              <Link href="/support/new">
                <Button className="mt-4 bg-sky-500 hover:bg-sky-600">Contacter le support</Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── Quick actions ── */}
      {!search && (
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {/* Submit ticket */}
            <Link href="/support/new">
              <div className="group p-6 rounded-2xl border border-gray-100 hover:border-sky-200 hover:shadow-md transition-all cursor-pointer bg-white">
                <div className="w-12 h-12 bg-sky-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-sky-100 transition-colors">
                  <TicketIcon className="w-6 h-6 text-sky-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">Soumettre un ticket</h3>
                <p className="text-sm text-gray-500">Créer une nouvelle demande d'assistance</p>
                <div className="flex items-center gap-1 mt-3 text-sky-600 text-sm font-medium">
                  Commencer <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            {/* Track tickets */}
            <Link href="/support/tickets">
              <div className="group p-6 rounded-2xl border border-gray-100 hover:border-orange-200 hover:shadow-md transition-all cursor-pointer bg-white">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-orange-100 transition-colors">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">Suivre mes tickets</h3>
                <p className="text-sm text-gray-500">Consulter l'état de vos demandes</p>
                <div className="flex items-center gap-1 mt-3 text-orange-600 text-sm font-medium">
                  Voir mes tickets <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>

            {/* Knowledge base */}
            <Link href="/support/knowledge">
              <div className="group p-6 rounded-2xl border border-gray-100 hover:border-purple-200 hover:shadow-md transition-all cursor-pointer bg-white">
                <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
                  <BookOpen className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-800 mb-1">Base de connaissances</h3>
                <p className="text-sm text-gray-500">Guides et articles d'aide</p>
                <div className="flex items-center gap-1 mt-3 text-purple-600 text-sm font-medium">
                  Parcourir <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          </div>

          {/* Categories */}
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Parcourir par catégorie</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map(({ label, icon: Icon, color }) => (
                <Link key={label} href={`/support/knowledge?category=${label}`}>
                  <div className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer hover:shadow-sm transition-all ${color}`}>
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="font-medium text-sm">{label}</span>
                    <ChevronRight className="w-4 h-4 ml-auto opacity-60" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Popular articles */}
          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-6">Articles populaires</h2>
            <PopularArticles />
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 bg-gray-50 mt-8">
        <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <HeadphonesIcon className="w-5 h-5 text-sky-500" />
            <span className="font-semibold">TicketStream</span>
            <span className="text-gray-400">— Support Centre</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <Link href="/support/new" className="hover:text-sky-600 transition-colors">Nouveau ticket</Link>
            <Link href="/support/tickets" className="hover:text-sky-600 transition-colors">Mes tickets</Link>
            <Link href="/support/knowledge" className="hover:text-sky-600 transition-colors">Documentation</Link>
            <Link href="/" className="hover:text-sky-600 transition-colors">← Espace agent</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PopularArticles() {
  const { data: articles, isLoading } = trpc.portal.listArticles.useQuery({}, { staleTime: 60_000 });

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  const top = (articles ?? []).slice(0, 5);
  if (top.length === 0) {
    return <p className="text-gray-500 text-sm">Aucun article disponible pour le moment.</p>;
  }

  return (
    <div className="space-y-2">
      {top.map((a: any) => (
        <Link key={a.articleId} href={`/support/knowledge/${a.articleId}`}>
          <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-sky-200 hover:bg-sky-50/40 transition-all cursor-pointer group">
            <BookOpen className="w-4 h-4 text-gray-400 group-hover:text-sky-500 transition-colors shrink-0" />
            <span className="text-gray-700 text-sm font-medium flex-1">{a.title}</span>
            <span className="text-xs text-gray-400">{a.views} vues</span>
            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-sky-500 transition-colors" />
          </div>
        </Link>
      ))}
    </div>
  );
}
