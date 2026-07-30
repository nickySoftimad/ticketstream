import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Ticket,
  MessageCircle,
  BookOpen,
  Settings,
  LogOut,
} from "lucide-react";
import { useState } from "react";

/**
 * Sidebar Component - TicketStream
 * Design: Warm Professional - White background with sky blue accents
 * Features: Navigation menu, active state, collapsible on mobile
 */
interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export default function Sidebar({ activeSection, onSectionChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Tableau de bord", icon: LayoutDashboard },
    { id: "tickets", label: "Tickets", icon: Ticket },
    { id: "chat", label: "Chat en direct", icon: MessageCircle },
    { id: "knowledge", label: "Base de connaissances", icon: BookOpen },
  ];

  return (
    <aside
      className={`${
        isCollapsed ? "w-20" : "w-64"
      } bg-white border-r border-sky-100 h-screen flex flex-col transition-all duration-300 shadow-sm`}
    >
      {/* Sidebar Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-sky-100">
        {!isCollapsed && <h2 className="text-sm font-semibold text-gray-700">Menu</h2>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 hover:bg-sky-50 rounded-lg transition-colors"
          title={isCollapsed ? "Développer" : "Réduire"}
        >
          <svg
            className={`w-5 h-5 text-sky-600 transition-transform ${isCollapsed ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${
                isActive
                  ? "bg-sky-50 text-sky-700 border-l-4 border-sky-500"
                  : "text-gray-600 hover:bg-sky-50 hover:text-sky-600"
              }`}
              title={isCollapsed ? item.label : ""}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              {isActive && !isCollapsed && (
                <div className="ml-auto w-2 h-2 bg-orange-500 rounded-full"></div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="px-3 py-4 border-t border-sky-100 space-y-2">
        <button
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 hover:bg-sky-50 hover:text-sky-600 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Paramètres" : ""}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Paramètres</span>}
        </button>

        <button
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors ${
            isCollapsed ? "justify-center" : ""
          }`}
          title={isCollapsed ? "Déconnexion" : ""}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
