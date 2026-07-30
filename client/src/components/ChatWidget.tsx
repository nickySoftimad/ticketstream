import { useState, useRef, useEffect, useCallback } from "react";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  HeadphonesIcon,
  Minimize2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useSocket } from "@/hooks/useSocket";

type Step = "closed" | "form" | "chat";

interface ChatMessage {
  sender: string;
  senderName?: string;
  text: string;
  createdAt?: string | Date;
}

export default function ChatWidget() {
  const [step, setStep] = useState<Step>("closed");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [liveMessages, setLiveMessages] = useState<ChatMessage[]>([]);
  const [agentTyping, setAgentTyping] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startChat = trpc.portal.startChat.useMutation({
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      setStep("chat");
    },
    onError: (err) => toast.error(err.message),
  });

  // Load initial messages from DB
  const { data: session } = trpc.portal.getChatSession.useQuery(
    { sessionId: sessionId!, email },
    { enabled: !!sessionId && !!email }
  );

  // Seed live messages from DB on first load
  useEffect(() => {
    if (session?.messages && liveMessages.length === 0) {
      setLiveMessages(session.messages as ChatMessage[]);
    }
  }, [session]);

  // Socket.io — customer mode
  const { connected, sendMessage: socketSend, sendTyping } = useSocket({
    sessionId: sessionId ?? "widget-pending",
    role: "customer",
    onMessage: (sid, msg) => {
      setLiveMessages(prev => [...prev, msg]);
      // If widget is closed, show unread indicator
      if (step === "closed" || step === "form") {
        setHasUnread(true);
      }
    },
    onTyping: (_sid, sender) => {
      if (sender === "agent") {
        setAgentTyping(true);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setAgentTyping(false), 2500);
      }
    },
  });

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveMessages, agentTyping]);

  // Clear unread when chat is opened
  useEffect(() => {
    if (step === "chat") setHasUnread(false);
  }, [step]);

  const handleStartChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    startChat.mutate({ customerName: name, customerEmail: email, initialMessage: message });
  };

  const handleSend = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !sessionId) return;
    // Optimistic update
    const optimisticMsg: ChatMessage = {
      sender: "customer",
      senderName: name,
      text: chatInput.trim(),
      createdAt: new Date(),
    };
    setLiveMessages(prev => [...prev, optimisticMsg]);
    socketSend(chatInput.trim(), name);
    setChatInput("");
  }, [chatInput, sessionId, name, socketSend]);

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setChatInput(e.target.value);
    sendTyping(name);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Chat window */}
      {step !== "closed" && (
        <div
          className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-[360px] flex flex-col overflow-hidden"
          style={{ maxHeight: "520px" }}
        >
          {/* Widget header */}
          <div className="bg-gradient-to-r from-sky-500 to-sky-600 px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
              <HeadphonesIcon className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-semibold text-sm">Support TicketStream</p>
              <p className="text-sky-100 text-xs flex items-center gap-1">
                <span className={`w-1.5 h-1.5 rounded-full inline-block ${connected ? "bg-green-400" : "bg-yellow-400"}`} />
                {connected ? "En ligne — répond en quelques minutes" : "Connexion..."}
              </p>
            </div>
            <button
              onClick={() => setStep("closed")}
              className="text-white/70 hover:text-white transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Form step */}
          {step === "form" && (
            <form onSubmit={handleStartChat} className="p-5 space-y-3 flex-1">
              <p className="text-sm text-gray-600 mb-4">
                Bonjour ! Comment pouvons-nous vous aider aujourd'hui ?
              </p>
              <Input
                placeholder="Votre nom"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="text-sm"
              />
              <Input
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="text-sm"
              />
              <Textarea
                placeholder="Décrivez votre problème..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="resize-none text-sm min-h-[80px]"
              />
              <Button
                type="submit"
                className="w-full bg-sky-500 hover:bg-sky-600"
                disabled={startChat.isPending}
              >
                {startChat.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" />Connexion...</>
                ) : (
                  "Démarrer le chat"
                )}
              </Button>
            </form>
          )}

          {/* Chat step */}
          {step === "chat" && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: "320px" }}>
                {/* Welcome message */}
                <div className="flex gap-2">
                  <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-xs font-bold text-orange-700 shrink-0">S</div>
                  <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-3 py-2 max-w-[80%]">
                    <p className="text-sm text-gray-800">
                      Bonjour {name} ! 👋 Un agent va vous répondre dans quelques instants.
                    </p>
                  </div>
                </div>

                {liveMessages.map((msg: ChatMessage, i: number) => {
                  const isCustomer = msg.sender === "customer";
                  return (
                    <div
                      key={i}
                      className={`flex gap-2 ${isCustomer ? "flex-row-reverse" : ""}`}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isCustomer
                            ? "bg-sky-100 text-sky-700"
                            : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {isCustomer ? (name[0]?.toUpperCase() ?? "C") : "S"}
                      </div>
                      <div
                        className={`rounded-2xl px-3 py-2 max-w-[80%] ${
                          isCustomer
                            ? "bg-sky-500 text-white rounded-tr-sm"
                            : "bg-gray-100 text-gray-800 rounded-tl-sm"
                        }`}
                      >
                        <p className="text-sm">{msg.text}</p>
                        {msg.createdAt && (
                          <p className={`text-xs mt-0.5 ${isCustomer ? "text-sky-200" : "text-gray-400"}`}>
                            {format(new Date(msg.createdAt), "HH:mm", { locale: fr })}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Agent typing indicator */}
                {agentTyping && (
                  <div className="flex gap-2">
                    <div className="w-7 h-7 bg-orange-100 rounded-full flex items-center justify-center text-xs font-bold text-orange-700 shrink-0">S</div>
                    <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-3 py-2.5 flex gap-1 items-center">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form onSubmit={handleSend} className="p-3 border-t border-gray-100 flex gap-2">
                <Input
                  placeholder="Votre message..."
                  value={chatInput}
                  onChange={handleTyping}
                  className="text-sm flex-1"
                />
                <Button
                  type="submit"
                  size="icon"
                  className="bg-sky-500 hover:bg-sky-600 shrink-0"
                  disabled={!chatInput.trim()}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Toggle button */}
      <div className="relative">
        <button
          onClick={() => setStep(step === "closed" ? "form" : "closed")}
          className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 active:scale-95 ${
            step !== "closed"
              ? "bg-gray-700 hover:bg-gray-800"
              : "bg-sky-500 hover:bg-sky-600"
          }`}
        >
          {step !== "closed" ? (
            <X className="w-6 h-6 text-white" />
          ) : (
            <MessageCircle className="w-6 h-6 text-white" />
          )}
        </button>
        {/* Unread indicator */}
        {step === "closed" && hasUnread && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-white animate-pulse" />
        )}
      </div>
    </div>
  );
}
