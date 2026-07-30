import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardPage from "./pages/DashboardPage";
import TicketsPage from "./pages/TicketsPage";
import ChatPage from "./pages/ChatPage";
import KnowledgePage from "./pages/KnowledgePage";
import TeamSettingsPage from "./pages/TeamSettingsPage";
import PortalHome from "./pages/portal/PortalHome";
import PortalNewTicket from "./pages/portal/PortalNewTicket";
import PortalMyTickets from "./pages/portal/PortalMyTickets";
import PortalKnowledge from "./pages/portal/PortalKnowledge";
import ChatWidget from "./components/ChatWidget";
import PortalAuth from "./pages/portal/PortalAuth";
import { CustomerAuthProvider } from "./contexts/CustomerAuthContext";
import { AgentAuthProvider } from "./contexts/AgentAuthContext";

/** Show the chat widget only on portal pages */
function PortalChatWidget() {
  const [location] = useLocation();
  const isPortal = location.startsWith("/support");
  if (!isPortal) return null;
  return <ChatWidget />;
}

function Router() {
  return (
    <Switch>
      {/* ── Agent dashboard ── */}
      <Route path="/" component={DashboardPage} />
      <Route path="/tickets" component={TicketsPage} />
      <Route path="/tickets/:ticketId" component={TicketsPage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/knowledge" component={KnowledgePage} />
      <Route path="/settings/team" component={TeamSettingsPage} />

      {/* ── Customer portal ── */}
      <Route path="/support" component={PortalHome} />
      <Route path="/support/auth" component={() => <PortalAuth />} />
      <Route path="/support/new" component={PortalNewTicket} />
      <Route path="/support/tickets" component={PortalMyTickets} />
      <Route path="/support/knowledge" component={PortalKnowledge} />
      <Route path="/support/knowledge/:articleId" component={PortalKnowledge} />

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AgentAuthProvider>
          <CustomerAuthProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
              <PortalChatWidget />
            </TooltipProvider>
          </CustomerAuthProvider>
        </AgentAuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
