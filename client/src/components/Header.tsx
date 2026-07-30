import { Button } from "@/components/ui/button";
import { Bell, Search, User } from "lucide-react";

/**
 * Header Component - TicketStream
 * Design: Warm Professional - Sky blue primary with white background
 * Features: Logo, search bar, notifications, user menu
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-sky-100 shadow-sm">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          <img
            src="https://d2xsxph8kpxj0f.cloudfront.net/310519663773785389/5NshiWBP7iym4M2yZmULNC/ticketstream-logo-NhDRf2FbTDszr99iqcg3kp.webp"
            alt="TicketStream"
            className="w-8 h-8"
          />
          <h1 className="text-xl font-bold text-sky-700">TicketStream</h1>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher des tickets..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-sky-100 bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 hover:bg-sky-50 rounded-lg transition-colors duration-150">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
          </button>

          {/* User Menu */}
          <button className="p-2 hover:bg-sky-50 rounded-lg transition-colors duration-150">
            <User className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
}
