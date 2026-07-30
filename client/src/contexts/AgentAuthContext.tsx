import { createContext, useContext, ReactNode } from "react";
import { trpc } from "@/lib/trpc";

interface AgentUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AgentAuthContextType {
  agent: AgentUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
}

const AgentAuthContext = createContext<AgentAuthContextType>({
  agent: null,
  isLoading: true,
  isAuthenticated: false,
  logout: () => {},
});

export function AgentAuthProvider({ children }: { children: ReactNode }) {
  const { data: agent, isLoading } = trpc.agentAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const utils = trpc.useUtils();
  const logoutMutation = trpc.agentAuth.logout.useMutation({
    onSuccess: () => {
      utils.agentAuth.me.invalidate();
    },
  });

  return (
    <AgentAuthContext.Provider
      value={{
        agent: agent ?? null,
        isLoading,
        isAuthenticated: !!agent,
        logout: () => logoutMutation.mutate(),
      }}
    >
      {children}
    </AgentAuthContext.Provider>
  );
}

export function useAgentAuth() {
  return useContext(AgentAuthContext);
}
