import TicketStreamLayout from "@/components/TicketStreamLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Ticket, Clock, CheckCircle, BarChart3, AlertTriangle,
  TrendingUp, Users, Zap, ArrowRight, RefreshCw
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: metrics, isLoading: metricsLoading } = trpc.tickets.metrics.useQuery();
  const { data: tickets, isLoading: ticketsLoading } = trpc.tickets.list.useQuery({ status: "open" });

  const seedMutation = trpc.tickets.seed.useMutation({
    onSuccess: async (data) => {
      if (data.seeded) {
        toast.success("Données de démonstration chargées !");
        await utils.tickets.invalidate();
        await utils.knowledge.invalidate();
        await utils.chat.invalidate();
      } else {
        toast.info("Les données sont déjà présentes.");
      }
    },
  });

  const seedKnowledge = trpc.knowledge.seed.useMutation({
    onSuccess: () => utils.knowledge.invalidate(),
  });
  const seedChat = trpc.chat.seed.useMutation({
    onSuccess: () => utils.chat.invalidate(),
  });

  const handleSeedAll = async () => {
    await seedMutation.mutateAsync();
    await seedKnowledge.mutateAsync();
    await seedChat.mutateAsync();
  };

  const priorityConfig = {
    critical: { label: "Critique", color: "bg-red-100 text-red-700", dot: "bg-red-500" },
    high: { label: "Haute", color: "bg-orange-100 text-orange-700", dot: "bg-orange-500" },
    medium: { label: "Moyenne", color: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-500" },
    low: { label: "Basse", color: "bg-green-100 text-green-700", dot: "bg-green-500" },
  };

  const statusConfig = {
    open: { label: "Ouvert", color: "bg-blue-100 text-blue-700" },
    pending: { label: "En attente", color: "bg-yellow-100 text-yellow-700" },
    resolved: { label: "Résolu", color: "bg-green-100 text-green-700" },
    closed: { label: "Fermé", color: "bg-slate-100 text-slate-600" },
  };

  return (
    <TicketStreamLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
            <p className="text-sm text-slate-500 mt-1">Bienvenue sur TicketStream. Voici vos métriques clés.</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSeedAll}
            disabled={seedMutation.isPending}
            className="gap-2 text-slate-600"
          >
            <RefreshCw className={`w-4 h-4 ${seedMutation.isPending ? "animate-spin" : ""}`} />
            Charger données démo
          </Button>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <Card className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Tickets ouverts</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {metricsLoading ? "—" : metrics?.open ?? 0}
                </p>
                <p className="text-xs text-slate-400 mt-1">Total: {metrics?.total ?? 0}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                <Ticket className="w-5 h-5 text-orange-500" />
              </div>
            </div>
          </Card>

          <Card className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">En attente</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {metricsLoading ? "—" : metrics?.pending ?? 0}
                </p>
                <p className="text-xs text-slate-400 mt-1">Nécessitent une action</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-sky-500" />
              </div>
            </div>
          </Card>

          <Card className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Résolus</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {metricsLoading ? "—" : metrics?.resolved ?? 0}
                </p>
                <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Taux de résolution
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
            </div>
          </Card>

          <Card className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Critiques</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">
                  {metricsLoading ? "—" : metrics?.critical ?? 0}
                </p>
                <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Priorité maximale
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent Tickets */}
          <div className="xl:col-span-2">
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-sky-500" />
                  Tickets récents ouverts
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation("/tickets")}
                  className="text-sky-600 hover:text-sky-700 gap-1 text-xs"
                >
                  Voir tout <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
              <div className="divide-y divide-slate-50">
                {ticketsLoading ? (
                  <div className="p-8 text-center text-slate-400 text-sm">Chargement...</div>
                ) : !tickets?.length ? (
                  <div className="p-8 text-center">
                    <p className="text-slate-400 text-sm mb-3">Aucun ticket ouvert</p>
                    <Button size="sm" variant="outline" onClick={handleSeedAll}>
                      Charger des données démo
                    </Button>
                  </div>
                ) : (
                  tickets.slice(0, 5).map((ticket: any) => {
                    const p = priorityConfig[ticket.priority as keyof typeof priorityConfig];
                    const s = statusConfig[ticket.status as keyof typeof statusConfig];
                    return (
                      <div
                        key={ticket.ticketId}
                        onClick={() => setLocation(`/tickets?id=${ticket.ticketId}`)}
                        className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <div className={`w-2 h-2 rounded-full shrink-0 ${p?.dot}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">{ticket.subject}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{ticket.customer} · {ticket.ticketId}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge className={`text-xs ${p?.color}`}>{p?.label}</Badge>
                          <Badge className={`text-xs ${s?.color}`}>{s?.label}</Badge>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="space-y-4">
            <Card className="p-5">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-500" />
                Statistiques rapides
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Résolus aujourd'hui", value: metrics?.resolved ?? 0, color: "text-sky-600" },
                  { label: "En attente", value: metrics?.pending ?? 0, color: "text-orange-500" },
                  { label: "Escaladés (critiques)", value: metrics?.critical ?? 0, color: "text-red-500" },
                  { label: "Total tickets", value: metrics?.total ?? 0, color: "text-green-500" },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                    <span className="text-sm text-slate-600">{stat.label}</span>
                    <span className={`text-sm font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 bg-gradient-to-br from-sky-50 to-blue-50 border-sky-200">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-orange-500" />
                <h3 className="font-semibold text-slate-800 text-sm">IA activée</h3>
                <Badge className="bg-orange-100 text-orange-700 text-xs ml-auto">Bêta</Badge>
              </div>
              <p className="text-xs text-slate-600 mb-3">
                Ouvrez un ticket et cliquez sur "Suggestions IA" pour obtenir des réponses automatiques générées par notre LLM.
              </p>
              <Button
                size="sm"
                className="w-full bg-sky-500 hover:bg-sky-600 text-white text-xs"
                onClick={() => setLocation("/tickets")}
              >
                Essayer sur un ticket
              </Button>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-500" />
                Équipe en ligne
              </h3>
              <div className="space-y-2">
                {["Alice M.", "Bob K.", "Claire D."].map((name, i) => (
                  <div key={name} className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-medium">
                      {name[0]}
                    </div>
                    <span className="text-sm text-slate-700">{name}</span>
                    <span className={`ml-auto w-2 h-2 rounded-full ${i < 2 ? "bg-green-400" : "bg-yellow-400"}`} />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </TicketStreamLayout>
  );
}
