import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Filter, Plus } from "lucide-react";
import { useState } from "react";

/**
 * TicketsView Component - TicketStream
 * Design: Warm Professional - Ticket queue with priority badges
 * Features: Ticket list, priority labels, thread view, internal notes
 */
interface Ticket {
  id: string;
  subject: string;
  customer: string;
  priority: "critical" | "high" | "medium" | "low";
  status: "open" | "pending" | "resolved";
  responseTime: string;
  lastUpdate: string;
}

export default function TicketsView() {
  const [selectedTicket, setSelectedTicket] = useState<string | null>("TKT-001");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const tickets: Ticket[] = [
    {
      id: "TKT-001",
      subject: "Impossible de se connecter à mon compte",
      customer: "Jean Dupont",
      priority: "high",
      status: "open",
      responseTime: "5 min",
      lastUpdate: "Il y a 2 min",
    },
    {
      id: "TKT-002",
      subject: "Demande de remboursement",
      customer: "Marie Martin",
      priority: "medium",
      status: "pending",
      responseTime: "15 min",
      lastUpdate: "Il y a 30 min",
    },
    {
      id: "TKT-003",
      subject: "Erreur de facturation",
      customer: "Pierre Bernard",
      priority: "critical",
      status: "open",
      responseTime: "2 min",
      lastUpdate: "À l'instant",
    },
    {
      id: "TKT-004",
      subject: "Question sur les fonctionnalités",
      customer: "Sophie Lefevre",
      priority: "low",
      status: "open",
      responseTime: "45 min",
      lastUpdate: "Il y a 1h",
    },
    {
      id: "TKT-005",
      subject: "Problème de synchronisation",
      customer: "Luc Moreau",
      priority: "high",
      status: "pending",
      responseTime: "8 min",
      lastUpdate: "Il y a 3h",
    },
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-700";
      case "high":
        return "bg-orange-100 text-orange-700";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case "critical":
        return "🔴 Critique";
      case "high":
        return "🟠 Élevée";
      case "medium":
        return "🟡 Moyenne";
      case "low":
        return "🟢 Basse";
      default:
        return priority;
    }
  };

  const filteredTickets =
    filterPriority === "all" ? tickets : tickets.filter((t) => t.priority === filterPriority);

  const currentTicket = tickets.find((t) => t.id === selectedTicket);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">File d'attente des tickets</h2>
        <p className="text-gray-600 mt-2">Gérez et répondez aux tickets d'assistance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tickets List */}
        <div className="lg:col-span-1 space-y-4">
          {/* Search and Filter */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-sky-100 bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white"
              />
            </div>

            {/* Priority Filter */}
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setFilterPriority("all")}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filterPriority === "all"
                    ? "bg-sky-500 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Tous
              </button>
              {["critical", "high", "medium", "low"].map((priority) => (
                <button
                  key={priority}
                  onClick={() => setFilterPriority(priority)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    filterPriority === priority
                      ? "bg-sky-500 text-white"
                      : getPriorityColor(priority)
                  }`}
                >
                  {getPriorityLabel(priority).split(" ")[1]}
                </button>
              ))}
            </div>
          </div>

          {/* Tickets List */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredTickets.map((ticket) => (
              <Card
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket.id)}
                className={`p-4 cursor-pointer transition-all duration-200 ${
                  selectedTicket === ticket.id
                    ? "bg-sky-50 border-sky-300 shadow-md"
                    : "hover:shadow-md hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-bold text-sky-600">{ticket.id}</span>
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {getPriorityLabel(ticket.priority).split(" ")[0]}
                  </Badge>
                </div>
                <h4 className="text-sm font-semibold text-gray-900 line-clamp-2">{ticket.subject}</h4>
                <p className="text-xs text-gray-500 mt-2">{ticket.customer}</p>
                <p className="text-xs text-gray-400 mt-1">{ticket.lastUpdate}</p>
              </Card>
            ))}
          </div>
        </div>

        {/* Ticket Details */}
        {currentTicket && (
          <div className="lg:col-span-2 space-y-4">
            {/* Ticket Header */}
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{currentTicket.subject}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Ticket {currentTicket.id} • {currentTicket.customer}
                  </p>
                </div>
                <Badge className={getPriorityColor(currentTicket.priority)}>
                  {getPriorityLabel(currentTicket.priority)}
                </Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-sky-100">
                <div>
                  <p className="text-xs text-gray-500">Statut</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1 capitalize">
                    {currentTicket.status === "open" ? "Ouvert" : currentTicket.status}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Temps de réponse</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{currentTicket.responseTime}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Dernière mise à jour</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{currentTicket.lastUpdate}</p>
                </div>
              </div>
            </Card>

            {/* Conversation Thread */}
            <Card className="p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Conversation</h4>
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {/* Customer Message */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-sky-600">C</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-900">Client</p>
                    <p className="text-sm text-gray-600 mt-1 bg-gray-50 p-3 rounded-lg">
                      Je n'arrive pas à accéder à mon compte. J'ai reçu une erreur 403.
                    </p>
                    <p className="text-xs text-gray-400 mt-2">Il y a 5 min</p>
                  </div>
                </div>

                {/* Support Message */}
                <div className="flex gap-3 justify-end">
                  <div className="flex-1 text-right">
                    <p className="text-xs font-semibold text-gray-900">Support</p>
                    <p className="text-sm text-gray-600 mt-1 bg-sky-50 p-3 rounded-lg text-left">
                      Merci de nous contacter. Pouvez-vous vérifier que vous utilisez la bonne adresse email ?
                    </p>
                    <p className="text-xs text-gray-400 mt-2">À l'instant</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-orange-600">S</span>
                  </div>
                </div>
              </div>

              {/* Reply Box */}
              <div className="mt-4 pt-4 border-t border-sky-100">
                <textarea
                  placeholder="Écrivez votre réponse..."
                  className="w-full p-3 border border-sky-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                  rows={3}
                />
                <div className="flex gap-2 mt-3">
                  <Button className="bg-sky-500 hover:bg-sky-600 text-white">Envoyer</Button>
                  <Button variant="outline">Ajouter une note interne</Button>
                </div>
              </div>
            </Card>

            {/* Internal Notes */}
            <Card className="p-6 bg-amber-50 border-amber-200">
              <h4 className="text-lg font-semibold text-amber-900 mb-3">📝 Notes internes</h4>
              <p className="text-sm text-amber-800 mb-3">
                Client a signalé un problème de connexion. Vérifier les logs d'authentification.
              </p>
              <textarea
                placeholder="Ajouter une note interne..."
                className="w-full p-3 border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none bg-white"
                rows={2}
              />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
