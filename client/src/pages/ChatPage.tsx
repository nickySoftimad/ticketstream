import { useState, useEffect, useRef, useCallback } from "react";
import TicketStreamLayout from "@/components/TicketStreamLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Send, MessageCircle, CheckCheck, Wifi, WifiOff } from "lucide-react";
import { useSocket } from "@/hooks/useSocket";

const statusConfig = {
  active: { label: "Actif", color: "bg-green-100 text-green-700", dot: "bg-green-400" },
  waiting: { label: "En attente", color: "bg-yellow-100 text-yellow-700", dot: "bg-yellow-400" },
  closed: { label: "Fermé", color: "bg-slate-100 text-slate-500", dot: "bg-slate-300" },
};

interface ChatMessage {
  sender: string;
  senderName?: string;
  text: string;
  createdAt?: string | Date;
}

export default function ChatPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [liveMessages, setLiveMessages] = useState<Record<string, ChatMessage[]>>({});
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [typingMap, setTypingMap] = useState<Record<string, boolean>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const utils = trpc.useUtils();

  const { data: sessions, isLoading } = trpc.chat.list.useQuery({});
  const { data: session } = trpc.chat.getById.useQuery(
    { sessionId: selectedSessionId! },
    { enabled: !!selectedSessionId }
  );

  const closeSession = trpc.chat.close.useMutation({
    onSuccess: () => {
      utils.chat.getById.invalidate({ sessionId: selectedSessionId! });
      utils.chat.list.invalidate();
    },
  });

  // Socket.io — agent mode, listens to all sessions via "agents" room
  const { connected, sendMessage: socketSend, sendTyping, markRead } = useSocket({
    sessionId: selectedSessionId ?? "agent-global",
    role: "agent",
    onMessage: (sid, msg) => {
      setLiveMessages(prev => ({
        ...prev,
        [sid]: [...(prev[sid] ?? []), msg],
      }));
    },
    onNewMessageForAgent: (sid, msg, unread) => {
      // Only increment unread if this session is not currently selected
      if (sid !== selectedSessionId) {
        setUnreadCounts(prev => ({ ...prev, [sid]: unread }));
      }
      setLiveMessages(prev => ({
        ...prev,
        [sid]: [...(prev[sid] ?? []), msg],
      }));
    },
    onTyping: (sid, sender) => {
      if (sender !== "agent") {
        setTypingMap(prev => ({ ...prev, [sid]: true }));
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => {
          setTypingMap(prev => ({ ...prev, [sid]: false }));
        }, 2500);
      }
    },
    onRead: (sid) => {
      setUnreadCounts(prev => ({ ...prev, [sid]: 0 }));
    },
  });

  // Seed live messages from DB when a session is selected
  useEffect(() => {
    if (session && selectedSessionId) {
      setLiveMessages(prev => ({
        ...prev,
        [selectedSessionId]: session.messages ?? [],
      }));
      // Mark as read
      markRead();
      setUnreadCounts(prev => ({ ...prev, [selectedSessionId]: 0 }));
    }
  }, [session, selectedSessionId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveMessages, selectedSessionId]);

  const handleSend = useCallback(() => {
    if (!messageText.trim() || !selectedSessionId) return;
    socketSend(messageText.trim(), "Agent Support");
    setMessageText("");
  }, [messageText, selectedSessionId, socketSend]);

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageText(e.target.value);
    if (selectedSessionId) sendTyping("agent");
  };

  const currentMessages = selectedSessionId
    ? (liveMessages[selectedSessionId] ?? session?.messages ?? [])
    : [];

  const isTyping = selectedSessionId ? typingMap[selectedSessionId] : false;

  return (
    <TicketStreamLayout>
      <div className="flex h-full overflow-hidden">
        {/* Sessions List */}
        <div className="w-72 shrink-0 border-r border-slate-200 bg-white flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-800 text-sm">Conversations</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {sessions?.filter((s: any) => s.status !== "closed").length ?? 0} actives
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {connected ? (
                <Wifi className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-slate-400" />
              )}
              <span className={`text-xs ${connected ? "text-green-600" : "text-slate-400"}`}>
                {connected ? "En direct" : "Hors ligne"}
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
            {isLoading ? (
              <div className="p-6 text-center text-slate-400 text-sm">Chargement...</div>
            ) : !sessions?.length ? (
              <div className="p-6 text-center text-slate-400 text-sm">Aucune conversation</div>
            ) : (
              sessions.map((s: any) => {
                const cfg = statusConfig[s.status as keyof typeof statusConfig];
                const isSelected = selectedSessionId === s.sessionId;
                const unread = unreadCounts[s.sessionId] ?? 0;
                return (
                  <div
                    key={s.sessionId}
                    onClick={() => setSelectedSessionId(s.sessionId)}
                    className={`px-4 py-3 cursor-pointer transition-colors ${
                      isSelected ? "bg-sky-50 border-l-2 border-l-sky-500" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="relative w-8 h-8 shrink-0">
                        <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-medium">
                          {s.customerName[0]}
                        </div>
                        {s.status === "active" && (
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-white" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-sm font-medium text-slate-800 truncate">{s.customerName}</p>
                          {unread > 0 && (
                            <span className="shrink-0 min-w-[18px] h-[18px] bg-orange-500 text-white text-xs font-bold rounded-full flex items-center justify-center px-1">
                              {unread}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${cfg?.dot}`} />
                          <Badge className={`text-xs px-1.5 py-0 ${cfg?.color}`}>{cfg?.label}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Window */}
        {!selectedSessionId ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <div className="text-center">
              <MessageCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Sélectionnez une conversation</p>
              <p className="text-slate-400 text-sm mt-1">Cliquez sur une session dans la liste</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden bg-white">
            {session && (
              <>
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-medium">
                      {session.customerName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">{session.customerName}</p>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${statusConfig[session.status as keyof typeof statusConfig]?.dot}`} />
                        <span className="text-xs text-slate-400">{statusConfig[session.status as keyof typeof statusConfig]?.label}</span>
                        {session.customerEmail && (
                          <span className="text-xs text-slate-400">· {session.customerEmail}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {session.status !== "closed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => closeSession.mutate({ sessionId: session.sessionId })}
                      className="text-slate-600 text-xs"
                    >
                      Fermer la session
                    </Button>
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-slate-50">
                  {currentMessages.map((msg: any, i: number) => {
                    const isAgent = msg.sender === "support" || msg.sender === "agent";
                    return (
                      <div key={i} className={`flex gap-2 ${isAgent ? "flex-row-reverse" : ""}`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium shrink-0 ${
                          !isAgent ? "bg-slate-200 text-slate-600" : "bg-sky-500 text-white"
                        }`}>
                          {!isAgent ? session.customerName[0] : "A"}
                        </div>
                        <div className={`max-w-[65%] px-3.5 py-2 rounded-2xl text-sm ${
                          !isAgent
                            ? "bg-white border border-slate-200 text-slate-800"
                            : "bg-sky-500 text-white"
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing indicator */}
                  {isTyping && (
                    <div className="flex gap-2">
                      <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600">
                        {session.customerName[0]}
                      </div>
                      <div className="bg-white border border-slate-200 px-3.5 py-2.5 rounded-2xl flex gap-1 items-center">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0ms]" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                {session.status !== "closed" ? (
                  <div className="px-6 py-4 border-t border-slate-100 bg-white flex gap-2">
                    <input
                      type="text"
                      value={messageText}
                      onChange={handleTyping}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      placeholder="Écrire un message..."
                      className="flex-1 text-sm border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                    />
                    <Button
                      onClick={handleSend}
                      disabled={!messageText.trim()}
                      className="bg-sky-500 hover:bg-sky-600 text-white"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center gap-2 text-sm text-slate-400">
                    <CheckCheck className="w-4 h-4" /> Session fermée
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </TicketStreamLayout>
  );
}
