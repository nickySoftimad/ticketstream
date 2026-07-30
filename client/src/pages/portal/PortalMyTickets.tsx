import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  ChevronRight,
  Send,
  Loader2,
  HeadphonesIcon,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  open: { label: "Ouvert", color: "bg-blue-50 text-blue-700 border-blue-200", icon: AlertCircle },
  pending: { label: "En attente", color: "bg-yellow-50 text-yellow-700 border-yellow-200", icon: Clock },
  resolved: { label: "Résolu", color: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
  closed: { label: "Fermé", color: "bg-gray-50 text-gray-600 border-gray-200", icon: XCircle },
};

const priorityConfig: Record<string, string> = {
  critical: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  medium: "bg-yellow-100 text-yellow-700",
  low: "bg-gray-100 text-gray-600",
};

export default function PortalMyTickets() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] ?? "");
  const [email, setEmail] = useState(params.get("email") ?? "");
  const [emailInput, setEmailInput] = useState(params.get("email") ?? "");
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);

  const { data: tickets, isLoading, refetch } = trpc.portal.getMyTickets.useQuery(
    { email },
    { enabled: !!email, staleTime: 10_000 }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setEmail(emailInput.trim());
    setSelectedTicket(null);
  };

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
            <span className="font-semibold text-gray-800">Mes tickets</span>
          </div>
          <Link href="/support/new" className="ml-auto">
            <Button size="sm" className="bg-sky-500 hover:bg-sky-600">
              + Nouveau ticket
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Email search */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 space-y-1">
              <Label htmlFor="email-search">Entrez votre adresse email pour retrouver vos tickets</Label>
              <Input
                id="email-search"
                type="email"
                placeholder="votre@email.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="bg-sky-500 hover:bg-sky-600 self-end">
              <Search className="w-4 h-4 mr-2" />
              Rechercher
            </Button>
          </form>
        </div>

        {/* Results */}
        {email && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Ticket list */}
            <div className="lg:col-span-2 space-y-3">
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-24 bg-white rounded-xl border border-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : tickets && tickets.length > 0 ? (
                tickets.map((t: any) => {
                  const st = statusConfig[t.status] ?? statusConfig.open;
                  const StatusIcon = st.icon;
                  return (
                    <div
                      key={t.ticketId}
                      onClick={() => setSelectedTicket(t.ticketId)}
                      className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-sm ${
                        selectedTicket === t.ticketId
                          ? "border-sky-300 shadow-sm ring-1 ring-sky-200"
                          : "border-gray-100"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="font-mono text-xs text-gray-400">{t.ticketId}</span>
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${st.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          {st.label}
                        </span>
                      </div>
                      <p className="font-medium text-gray-800 text-sm leading-snug mb-2 line-clamp-2">
                        {t.subject}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityConfig[t.priority] ?? priorityConfig.medium}`}>
                          {t.priority}
                        </span>
                        <span className="text-xs text-gray-400">
                          {format(new Date(t.createdAt), "d MMM yyyy", { locale: fr })}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
                  <Clock className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Aucun ticket trouvé pour cet email.</p>
                  <Link href="/support/new">
                    <Button size="sm" className="mt-4 bg-sky-500 hover:bg-sky-600">
                      Créer un ticket
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Ticket detail */}
            <div className="lg:col-span-3">
              {selectedTicket ? (
                <TicketDetail ticketId={selectedTicket} email={email} onRefresh={refetch} />
              ) : (
                <div className="bg-white rounded-xl border border-gray-100 p-12 text-center h-full flex flex-col items-center justify-center">
                  <ChevronRight className="w-10 h-10 text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm">Sélectionnez un ticket pour voir les détails</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TicketDetail({
  ticketId,
  email,
  onRefresh,
}: {
  ticketId: string;
  email: string;
  onRefresh: () => void;
}) {
  const [reply, setReply] = useState("");
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [rated, setRated] = useState(false);

  const { data: ticket, isLoading, refetch } = trpc.portal.getTicketById.useQuery(
    { ticketId, email },
    { staleTime: 5_000 }
  );

  const replyMutation = trpc.portal.replyToTicket.useMutation({
    onSuccess: () => {
      setReply("");
      refetch();
      onRefresh();
      toast.success("Réponse envoyée !");
    },
    onError: (err) => toast.error(err.message),
  });

  const rateMutation = trpc.portal.rateTicket.useMutation({
    onSuccess: () => {
      setRated(true);
      toast.success("Merci pour votre évaluation !");
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4 animate-pulse">
        <div className="h-6 bg-gray-100 rounded w-2/3" />
        <div className="h-4 bg-gray-100 rounded w-1/3" />
        <div className="space-y-3 mt-6">
          {[1, 2].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  const st = statusConfig[ticket.status] ?? statusConfig.open;
  const StatusIcon = st.icon;
  const messages = (ticket.messages ?? []) as any[];

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h2 className="font-semibold text-gray-800 leading-snug">{ticket.subject}</h2>
          <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full border font-medium shrink-0 ${st.color}`}>
            <StatusIcon className="w-3 h-3" />
            {st.label}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="font-mono">{ticket.ticketId}</span>
          <span>•</span>
          <span>{format(new Date(ticket.createdAt as any), "d MMMM yyyy à HH:mm", { locale: fr })}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-80">
        {messages.map((msg: any, i: number) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.sender === "customer" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                msg.sender === "customer"
                  ? "bg-sky-100 text-sky-700"
                  : "bg-orange-100 text-orange-700"
              }`}
            >
              {msg.sender === "customer" ? "V" : "S"}
            </div>
            <div className={`max-w-[75%] ${msg.sender === "customer" ? "items-end" : "items-start"} flex flex-col gap-1`}>
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.sender === "customer"
                    ? "bg-sky-500 text-white rounded-tr-sm"
                    : "bg-gray-100 text-gray-800 rounded-tl-sm"
                }`}
              >
                {msg.text}
              </div>
              <span className="text-xs text-gray-400 px-1">
                {msg.senderName} •{" "}
                {msg.createdAt
                  ? format(new Date(msg.createdAt), "d MMM, HH:mm", { locale: fr })
                  : ""}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Rating (if resolved) */}
      {ticket.status === "resolved" && !rated && (
        <div className="px-5 py-4 bg-green-50 border-t border-green-100">
          <p className="text-sm font-medium text-green-800 mb-3">
            ✅ Votre ticket est résolu. Évaluez notre support :
          </p>
          <div className="flex items-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setRating(s)}
                className={`transition-colors ${s <= rating ? "text-yellow-400" : "text-gray-300"}`}
              >
                <Star className="w-6 h-6 fill-current" />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <>
              <Input
                placeholder="Commentaire optionnel..."
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                className="mb-2 text-sm"
              />
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() =>
                  rateMutation.mutate({
                    ticketId: ticket.ticketId,
                    email,
                    rating,
                    comment: ratingComment,
                  })
                }
                disabled={rateMutation.isPending}
              >
                Envoyer l'évaluation
              </Button>
            </>
          )}
        </div>
      )}

      {/* Reply box */}
      {ticket.status !== "closed" && (
        <div className="p-4 border-t border-gray-100">
          <div className="flex gap-3">
            <Textarea
              placeholder="Votre réponse..."
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className="resize-none text-sm min-h-[80px]"
            />
            <Button
              className="bg-sky-500 hover:bg-sky-600 self-end px-3"
              disabled={!reply.trim() || replyMutation.isPending}
              onClick={() =>
                replyMutation.mutate({
                  ticketId: ticket.ticketId,
                  email,
                  text: reply,
                  senderName: ticket.customer,
                })
              }
            >
              {replyMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
