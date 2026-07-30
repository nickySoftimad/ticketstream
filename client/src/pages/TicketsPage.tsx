import { useState } from "react";
import TicketStreamLayout from "@/components/TicketStreamLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sparkles, Send, Lock, Unlock, ThumbsUp, ThumbsDown,
  Copy, AlertCircle, Zap, RefreshCw, Plus, Filter,
  ChevronRight, MessageSquare, User, Clock
} from "lucide-react";
import { toast } from "sonner";
import { useSearch } from "wouter";

const priorityConfig = {
  critical: { label: "Critique", color: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" },
  high: { label: "Haute", color: "bg-orange-100 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  medium: { label: "Moyenne", color: "bg-yellow-100 text-yellow-700 border-yellow-200", dot: "bg-yellow-500" },
  low: { label: "Basse", color: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
};

const statusConfig = {
  open: { label: "Ouvert", color: "bg-blue-100 text-blue-700" },
  pending: { label: "En attente", color: "bg-yellow-100 text-yellow-700" },
  resolved: { label: "Résolu", color: "bg-green-100 text-green-700" },
  closed: { label: "Fermé", color: "bg-slate-100 text-slate-600" },
};

export default function TicketsPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialId = params.get("id") ?? null;

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(initialId);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [replyText, setReplyText] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState<number>(0);
  const [feedback, setFeedback] = useState<Record<number, boolean | null>>({});
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const utils = trpc.useUtils();

  const { data: tickets, isLoading } = trpc.tickets.list.useQuery(
    statusFilter !== "all" ? { status: statusFilter as any } : {}
  );
  const { data: ticket } = trpc.tickets.getById.useQuery(
    { ticketId: selectedTicketId! },
    { enabled: !!selectedTicketId }
  );

  const addMessage = trpc.tickets.addMessage.useMutation({
    onSuccess: () => {
      utils.tickets.getById.invalidate({ ticketId: selectedTicketId! });
      setReplyText("");
    },
  });

  const updateTicket = trpc.tickets.update.useMutation({
    onSuccess: () => {
      utils.tickets.getById.invalidate({ ticketId: selectedTicketId! });
      utils.tickets.list.invalidate();
      toast.success("Ticket mis à jour");
    },
  });

  const generateSuggestions = trpc.ai.generateSuggestions.useMutation({
    onSuccess: (data) => {
      toast.success(data.cached ? "Suggestions récupérées du cache" : "Suggestions IA générées !");
    },
    onError: () => toast.error("Erreur lors de la génération des suggestions"),
  });

  const recordFeedback = trpc.ai.recordFeedback.useMutation();

  const { data: cachedSuggestions } = trpc.ai.getSuggestions.useQuery(
    { ticketId: selectedTicketId! },
    { enabled: !!selectedTicketId && showAI }
  );

  const suggestions = generateSuggestions.data?.suggestions ?? cachedSuggestions?.suggestions ?? [];

  const handleSend = () => {
    if (!replyText.trim() || !selectedTicketId) return;
    addMessage.mutate({
      ticketId: selectedTicketId,
      message: { sender: "support", senderName: "Agent Support", text: replyText, isInternal },
    });
  };

  const handleGenerateAI = () => {
    if (!ticket) return;
    setShowAI(true);
    const lastCustomerMsg = [...(ticket.messages ?? [])].reverse().find((m: any) => m.sender === "customer");
    generateSuggestions.mutate({
      ticketId: ticket.ticketId,
      subject: ticket.subject,
      description: lastCustomerMsg?.text ?? ticket.subject,
      priority: ticket.priority as any,
      customerName: ticket.customer,
    });
  };

  const handleUseSuggestion = (content: string, idx: number) => {
    setReplyText(content);
    setShowAI(false);
    recordFeedback.mutate({ ticketId: selectedTicketId!, suggestionIndex: idx, helpful: true, used: true });
    toast.success("Suggestion insérée dans l'éditeur de réponse");
  };

  const handleCopy = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleFeedback = (idx: number, helpful: boolean) => {
    setFeedback((p) => ({ ...p, [idx]: helpful }));
    recordFeedback.mutate({ ticketId: selectedTicketId!, suggestionIndex: idx, helpful });
  };

  const getConfidenceColor = (c: number) =>
    c >= 85 ? "bg-green-100 text-green-700" : c >= 70 ? "bg-yellow-100 text-yellow-700" : "bg-orange-100 text-orange-700";

  return (
    <TicketStreamLayout>
      <div className="flex h-full overflow-hidden">
        {/* ── Ticket Queue ── */}
        <div className="w-80 shrink-0 border-r border-slate-200 bg-white flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 text-sm">File d'attente</h2>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
              </Button>
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                <Plus className="w-3.5 h-3.5 text-slate-400" />
              </Button>
            </div>
          </div>

          {/* Status Filter */}
          <div className="px-3 py-2 flex gap-1 overflow-x-auto border-b border-slate-50">
            {["all", "open", "pending", "resolved"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  statusFilter === s
                    ? "bg-sky-100 text-sky-700"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {s === "all" ? "Tous" : statusConfig[s as keyof typeof statusConfig]?.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {isLoading ? (
              <div className="p-6 text-center text-slate-400 text-sm">Chargement...</div>
            ) : !tickets?.length ? (
              <div className="p-6 text-center text-slate-400 text-sm">Aucun ticket</div>
            ) : (
              tickets.map((t: any) => {
                const p = priorityConfig[t.priority as keyof typeof priorityConfig];
                const s = statusConfig[t.status as keyof typeof statusConfig];
                const isSelected = selectedTicketId === t.ticketId;
                return (
                  <div
                    key={t.ticketId}
                    onClick={() => { setSelectedTicketId(t.ticketId); setShowAI(false); }}
                    className={`px-4 py-3 cursor-pointer transition-colors ${
                      isSelected ? "bg-sky-50 border-l-2 border-l-sky-500" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-2 mb-1.5">
                      <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${p?.dot}`} />
                      <p className="text-sm font-medium text-slate-800 leading-snug flex-1 min-w-0 truncate">
                        {t.subject}
                      </p>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                    </div>
                    <div className="flex items-center gap-2 pl-4">
                      <span className="text-xs text-slate-400">{t.customer}</span>
                      <span className="text-xs text-slate-300">·</span>
                      <span className="text-xs text-slate-400">{t.ticketId}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-2 pl-4">
                      <Badge className={`text-xs px-1.5 py-0 ${p?.color}`}>{p?.label}</Badge>
                      <Badge className={`text-xs px-1.5 py-0 ${s?.color}`}>{s?.label}</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── Ticket Detail ── */}
        {!selectedTicketId ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Sélectionnez un ticket</p>
              <p className="text-slate-400 text-sm mt-1">Cliquez sur un ticket dans la liste</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* Thread */}
            <div className="flex-1 flex flex-col overflow-hidden bg-white">
              {ticket && (
                <>
                  {/* Ticket Header */}
                  <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-slate-400 font-mono">{ticket.ticketId}</span>
                        <Badge className={`text-xs ${statusConfig[ticket.status as keyof typeof statusConfig]?.color}`}>
                          {statusConfig[ticket.status as keyof typeof statusConfig]?.label}
                        </Badge>
                        <Badge className={`text-xs ${priorityConfig[ticket.priority as keyof typeof priorityConfig]?.color}`}>
                          {priorityConfig[ticket.priority as keyof typeof priorityConfig]?.label}
                        </Badge>
                      </div>
                      <h2 className="font-semibold text-slate-900 text-base">{ticket.subject}</h2>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><User className="w-3 h-3" />{ticket.customer}</span>
                        {ticket.customerEmail && <span>{ticket.customerEmail}</span>}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(ticket.createdAt).toLocaleDateString("fr-FR")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleGenerateAI}
                        disabled={generateSuggestions.isPending}
                        className="gap-1.5 text-orange-600 border-orange-200 hover:bg-orange-50 text-xs"
                      >
                        {generateSuggestions.isPending
                          ? <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          : <Sparkles className="w-3.5 h-3.5" />}
                        Suggestions IA
                      </Button>
                      {ticket.status !== "resolved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTicket.mutate({ ticketId: ticket.ticketId, status: "resolved" })}
                          className="text-green-600 border-green-200 hover:bg-green-50 text-xs"
                        >
                          Résoudre
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                    {(ticket.messages ?? []).map((msg: any, i: number) => (
                      <div key={i} className={`flex gap-3 ${msg.sender === "support" ? "flex-row-reverse" : ""}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${
                          msg.sender === "customer" ? "bg-slate-200 text-slate-600" :
                          msg.isInternal ? "bg-yellow-100 text-yellow-700" : "bg-sky-100 text-sky-600"
                        }`}>
                          {msg.sender === "customer" ? msg.senderName?.[0] ?? "C" : "A"}
                        </div>
                        <div className={`max-w-[70%] ${msg.sender === "support" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                          {msg.isInternal && (
                            <div className="flex items-center gap-1 text-xs text-yellow-600">
                              <Lock className="w-3 h-3" /> Note interne
                            </div>
                          )}
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            msg.isInternal
                              ? "bg-yellow-50 border border-yellow-200 text-yellow-900"
                              : msg.sender === "customer"
                              ? "bg-slate-100 text-slate-800"
                              : "bg-sky-500 text-white"
                          }`}>
                            {msg.text}
                          </div>
                          <span className="text-xs text-slate-400">
                            {msg.senderName} · {new Date(msg.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reply Box */}
                  <div className="border-t border-slate-100 px-6 py-4 bg-white">
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        onClick={() => setIsInternal(false)}
                        className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-colors ${
                          !isInternal ? "bg-sky-100 text-sky-700" : "text-slate-500 hover:bg-slate-100"
                        }`}
                      >
                        <Unlock className="w-3 h-3" /> Réponse publique
                      </button>
                      <button
                        onClick={() => setIsInternal(true)}
                        className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-colors ${
                          isInternal ? "bg-yellow-100 text-yellow-700" : "text-slate-500 hover:bg-slate-100"
                        }`}
                      >
                        <Lock className="w-3 h-3" /> Note interne
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={isInternal ? "Ajouter une note interne (visible uniquement par l'équipe)..." : "Écrire une réponse au client..."}
                        rows={3}
                        className="flex-1 resize-none text-sm border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                      />
                      <Button
                        onClick={handleSend}
                        disabled={!replyText.trim() || addMessage.isPending}
                        className="self-end bg-sky-500 hover:bg-sky-600 text-white px-4"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* ── AI Suggestions Panel ── */}
            {showAI && (
              <div className="w-80 shrink-0 border-l border-slate-200 bg-white overflow-y-auto">
                <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-orange-500" />
                    <span className="font-semibold text-slate-800 text-sm">Suggestions IA</span>
                    <Badge className="bg-orange-100 text-orange-700 text-xs">Bêta</Badge>
                  </div>
                  <button onClick={() => setShowAI(false)} className="text-slate-400 hover:text-slate-600 text-xs">✕</button>
                </div>

                <div className="p-4 space-y-3">
                  {/* Info Banner */}
                  <div className="flex gap-2 p-3 bg-orange-50 rounded-lg border border-orange-100">
                    <Zap className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-orange-800">
                      {generateSuggestions.isPending
                        ? "Analyse du ticket en cours..."
                        : `${suggestions.length} suggestion(s) générée(s) par l'IA`}
                    </p>
                  </div>

                  {generateSuggestions.isPending ? (
                    <div className="flex flex-col items-center py-8 gap-3">
                      <RefreshCw className="w-6 h-6 text-sky-400 animate-spin" />
                      <p className="text-xs text-slate-500">Génération en cours...</p>
                    </div>
                  ) : (
                    suggestions.map((s: any, idx: number) => (
                      <Card
                        key={idx}
                        onClick={() => setSelectedSuggestionIdx(idx)}
                        className={`p-3 cursor-pointer transition-all ${
                          selectedSuggestionIdx === idx
                            ? "border-sky-300 bg-sky-50 shadow-sm"
                            : "hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-xs font-semibold text-slate-800 flex-1">{s.title}</p>
                          <Badge className={`text-xs shrink-0 ${getConfidenceColor(s.confidence)}`}>
                            {s.confidence}%
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1.5 mb-2">
                          <Badge className="bg-sky-100 text-sky-700 text-xs">{s.category}</Badge>
                          <span className="text-xs text-slate-400">~{s.timeToResolve}</span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2 mb-2">{s.content}</p>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => { e.stopPropagation(); handleFeedback(idx, true); }}
                            className={`p-1 rounded transition-colors ${feedback[idx] === true ? "bg-green-100 text-green-600" : "text-slate-300 hover:text-green-500"}`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); handleFeedback(idx, false); }}
                            className={`p-1 rounded transition-colors ${feedback[idx] === false ? "bg-red-100 text-red-500" : "text-slate-300 hover:text-red-400"}`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </Card>
                    ))
                  )}

                  {/* Selected Suggestion Detail */}
                  {!generateSuggestions.isPending && suggestions[selectedSuggestionIdx] && (
                    <Card className="p-3 bg-sky-50 border-sky-200">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-medium text-slate-700">Aperçu complet</p>
                        <button
                          onClick={() => handleCopy(suggestions[selectedSuggestionIdx].content, selectedSuggestionIdx)}
                          className="text-xs text-sky-600 hover:text-sky-700 flex items-center gap-1"
                        >
                          {copiedIdx === selectedSuggestionIdx ? "Copié !" : <><Copy className="w-3 h-3" /> Copier</>}
                        </button>
                      </div>
                      <div className="bg-white rounded-lg p-2.5 max-h-36 overflow-y-auto mb-3">
                        <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed">
                          {suggestions[selectedSuggestionIdx].content}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-xs h-8"
                          onClick={() => handleUseSuggestion(suggestions[selectedSuggestionIdx].content, selectedSuggestionIdx)}
                        >
                          Utiliser cette réponse
                        </Button>
                      </div>
                      <div className="mt-2 flex gap-1.5 items-start">
                        <AlertCircle className="w-3 h-3 text-sky-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-sky-700">Vérifiez toujours avant d'envoyer.</p>
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </TicketStreamLayout>
  );
}
