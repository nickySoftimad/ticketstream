import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Send, Phone, Video, MoreVertical } from "lucide-react";
import { useState } from "react";

/**
 * LiveChat Component - TicketStream
 * Design: Warm Professional - Real-time chat interface
 * Features: Active conversations, status indicators, message thread
 */
interface ChatSession {
  id: string;
  customerName: string;
  status: "active" | "waiting" | "closed";
  duration: string;
  lastMessage: string;
}

export default function LiveChat() {
  const [selectedChat, setSelectedChat] = useState<string | null>("CHAT-001");
  const [messages, setMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: "customer", text: "Bonjour, j'ai une question sur votre service", time: "14:32" },
    { sender: "support", text: "Bienvenue ! Comment puis-je vous aider ?", time: "14:33" },
    { sender: "customer", text: "Je voudrais savoir si vous offrez une version gratuite", time: "14:34" },
    {
      sender: "support",
      text: "Oui, nous proposons un plan gratuit avec les fonctionnalités de base. Voulez-vous plus d'informations ?",
      time: "14:35",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const chatSessions: ChatSession[] = [
    {
      id: "CHAT-001",
      customerName: "Alice Johnson",
      status: "active",
      duration: "5 min",
      lastMessage: "Merci pour votre aide !",
    },
    {
      id: "CHAT-002",
      customerName: "Bob Smith",
      status: "waiting",
      duration: "2 min",
      lastMessage: "Vous êtes là ?",
    },
    {
      id: "CHAT-003",
      customerName: "Carol Williams",
      status: "active",
      duration: "12 min",
      lastMessage: "Parfait, ça fonctionne maintenant",
    },
    {
      id: "CHAT-004",
      customerName: "David Brown",
      status: "closed",
      duration: "8 min",
      lastMessage: "Conversation terminée",
    },
  ];

  const currentChat = chatSessions.find((c) => c.id === selectedChat);

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      setMessages([...messages, { sender: "support", text: inputMessage, time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) }]);
      setInputMessage("");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "waiting":
        return "bg-yellow-100 text-yellow-700";
      case "closed":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "🟢 Actif";
      case "waiting":
        return "🟡 En attente";
      case "closed":
        return "⚫ Fermé";
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Chat en direct</h2>
        <p className="text-gray-600 mt-2">Gérez les conversations en temps réel avec les clients.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Sessions List */}
        <div className="lg:col-span-1">
          <Card className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversations actives</h3>
            <div className="space-y-2 max-h-[600px] overflow-y-auto">
              {chatSessions.map((chat) => (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedChat === chat.id
                      ? "bg-sky-50 border border-sky-300 shadow-md"
                      : "hover:bg-gray-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="font-semibold text-gray-900 text-sm">{chat.customerName}</span>
                    <Badge className={getStatusColor(chat.status)}>
                      {getStatusLabel(chat.status).split(" ")[0]}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1">{chat.lastMessage}</p>
                  <p className="text-xs text-gray-400 mt-1">{chat.duration}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Chat Window */}
        {currentChat && (
          <div className="lg:col-span-2 flex flex-col">
            {/* Chat Header */}
            <Card className="p-4 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center">
                    <span className="text-sm font-bold text-sky-600">
                      {currentChat.customerName.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{currentChat.customerName}</h3>
                    <p className="text-xs text-gray-500">{currentChat.duration}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-sky-50 rounded-lg transition-colors">
                    <Phone className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-sky-50 rounded-lg transition-colors">
                    <Video className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-sky-50 rounded-lg transition-colors">
                    <MoreVertical className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            </Card>

            {/* Messages */}
            <Card className="flex-1 p-4 mb-4 overflow-y-auto space-y-4">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.sender === "support" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-xs ${
                      msg.sender === "support"
                        ? "bg-sky-500 text-white rounded-lg rounded-tr-none"
                        : "bg-gray-100 text-gray-900 rounded-lg rounded-tl-none"
                    } p-3`}
                  >
                    <p className="text-sm">{msg.text}</p>
                    <p className={`text-xs mt-1 ${msg.sender === "support" ? "text-sky-100" : "text-gray-500"}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
            </Card>

            {/* Message Input */}
            <Card className="p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Écrivez votre message..."
                  className="flex-1 px-4 py-2 border border-sky-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <Button
                  onClick={handleSendMessage}
                  className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
