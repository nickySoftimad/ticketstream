import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  LayoutDashboard,
  Ticket,
  MessageCircle,
  BookOpen,
  Settings,
  LogOut,
  Bell,
  BellOff,
  Search,
  ChevronLeft,
  Zap,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAgentAuth } from "@/contexts/AgentAuthContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import AgentAuth from "@/pages/AgentAuth";

const navItems = [
  { icon: LayoutDashboard, label: "Tableau de bord", path: "/" },
  { icon: Ticket, label: "Tickets", path: "/tickets" },
  { icon: MessageCircle, label: "Chat en direct", path: "/chat" },
  { icon: BookOpen, label: "Base de connaissances", path: "/knowledge" },
];

export default function TicketStreamLayout({ children }: { children: React.ReactNode }) {
  const { agent, isLoading, isAuthenticated, logout } = useAgentAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-6 h-6 animate-spin text-sky-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AgentAuth />;
  }

  return (
    <TicketStreamLayoutContent agentName={agent?.name} onLogout={logout}>
      {children}
    </TicketStreamLayoutContent>
  );
}

function TicketStreamLayoutContent({
  children,
  agentName,
  onLogout,
}: {
  children: React.ReactNode;
  agentName?: string;
  onLogout: () => void;
}) {
  const [location, setLocation] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: metrics } = trpc.tickets.metrics.useQuery();
  const { data: chatSessions } = trpc.chat.list.useQuery(
    { status: "waiting" },
    { refetchInterval: 15_000 } // Poll every 15s for new waiting chats
  );
  const unreadChats = chatSessions?.length ?? 0;
  const { supported, subscribed, loading: pushLoading, subscribe, unsubscribe } =
    usePushNotifications("agent");

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* ── Sidebar ── */}
      <aside
        className={`flex flex-col bg-white border-r border-slate-200 transition-all duration-200 shrink-0 ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-100">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="font-bold text-slate-800 text-lg tracking-tight">TicketStream</span>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto p-1 rounded-md hover:bg-slate-100 text-slate-400 transition-colors"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => setLocation(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-sky-50 text-sky-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-sky-500" : ""}`} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.path === "/tickets" && metrics?.open ? (
                  <Badge className="ml-auto bg-orange-100 text-orange-700 text-xs px-1.5 py-0">
                    {metrics.open}
                  </Badge>
                ) : null}
                {!collapsed && item.path === "/chat" && unreadChats > 0 && (
                  <Badge className="ml-auto bg-green-100 text-green-700 text-xs px-1.5 py-0">
                    {unreadChats}
                  </Badge>
                )}
                {!collapsed && item.path === "/chat" && unreadChats === 0 && (
                  <span className="ml-auto w-2 h-2 rounded-full bg-green-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-slate-100 p-2 space-y-1">
          <button
            onClick={() => setLocation("/settings/team")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-colors"
            title={collapsed ? "Paramètres" : undefined}
          >
            <Settings className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Paramètres</span>}
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-500 hover:bg-slate-50 hover:text-red-600 transition-colors"
            title={collapsed ? "Déconnexion" : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center gap-4 px-6 shrink-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher des tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            {supported && (
              <button
                onClick={() => (subscribed ? unsubscribe() : subscribe())}
                disabled={pushLoading}
                title={subscribed ? "Désactiver les notifications push" : "Activer les notifications push"}
                className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors disabled:opacity-50"
              >
                {subscribed ? <Bell className="w-5 h-5 text-sky-600" /> : <BellOff className="w-5 h-5" />}
                {metrics?.critical ? (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange-500" />
                ) : null}
              </button>
            )}
            <div
              className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 font-semibold text-sm"
              title={agentName}
            >
              {agentName?.charAt(0).toUpperCase() ?? "A"}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 px-6 py-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>© 2024 TicketStream — Plateforme SaaS d'assistance</span>
            <div className="flex items-center gap-4">
              <a href="#" className="hover:text-sky-500 flex items-center gap-1 transition-colors">
                Documentation API <ExternalLink className="w-3 h-3" />
              </a>
              <a href="#" className="hover:text-sky-500 flex items-center gap-1 transition-colors">
                Webhooks <ExternalLink className="w-3 h-3" />
              </a>
              <a href="#" className="hover:text-sky-500 flex items-center gap-1 transition-colors">
                Statut du service <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
