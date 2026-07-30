import { createContext, useContext, ReactNode } from "react";
import { trpc } from "@/lib/trpc";

interface CustomerUser {
  id: string;
  email: string;
  name: string;
}

interface CustomerAuthContextType {
  customer: CustomerUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  logout: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextType>({
  customer: null,
  isLoading: true,
  isAuthenticated: false,
  logout: () => {},
});

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const { data: customer, isLoading } = trpc.customerAuth.me.useQuery(undefined, {
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const utils = trpc.useUtils();
  const logoutMutation = trpc.customerAuth.logout.useMutation({
    onSuccess: () => {
      utils.customerAuth.me.invalidate();
      utils.customerAuth.myTickets.invalidate();
    },
  });

  return (
    <CustomerAuthContext.Provider
      value={{
        customer: customer ?? null,
        isLoading,
        isAuthenticated: !!customer,
        logout: () => logoutMutation.mutate(),
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
