import { useState } from "react";
import TicketStreamLayout from "@/components/TicketStreamLayout";
import { trpc } from "@/lib/trpc";
import { useAgentAuth } from "@/contexts/AgentAuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, UserPlus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

function TeamSettingsContent() {
  const { agent } = useAgentAuth();
  const utils = trpc.useUtils();
  const { data: agents, isLoading } = trpc.agentAuth.list.useQuery();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"agent" | "admin">("agent");

  const createAgent = trpc.agentAuth.register.useMutation({
    onSuccess: () => {
      toast.success("Agent créé avec succès !");
      setName("");
      setEmail("");
      setPassword("");
      setRole("agent");
      utils.agentAuth.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const removeAgent = trpc.agentAuth.remove.useMutation({
    onSuccess: () => {
      toast.success("Agent supprimé.");
      utils.agentAuth.list.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  if (agent?.role !== "admin") {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6 flex items-center gap-3 text-orange-700">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <p className="text-sm">Cette page est réservée aux administrateurs.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Le nom est requis.");
      return;
    }
    createAgent.mutate({ name, email, password, role });
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Équipe</h1>
        <p className="text-slate-500 text-sm mt-1">Gérez les comptes agents ayant accès au tableau de bord.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-sky-500" />
            Ajouter un agent
          </CardTitle>
          <CardDescription>Créez un compte pour un nouveau membre de l'équipe support.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Nom complet</label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jean Dupont" required />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Email</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jean@ticketstream.com"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Mot de passe</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
                minLength={6}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Rôle</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "agent" | "admin")}
                className="w-full h-10 px-3 rounded-md border border-input bg-transparent text-sm"
              >
                <option value="agent">Agent</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={createAgent.isPending} className="bg-sky-500 hover:bg-sky-600">
                {createAgent.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin mr-2" />Création...</>
                ) : (
                  "Créer le compte"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Membres de l'équipe</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {agents?.map((a: any) => (
                <div key={a._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{a.name}</p>
                    <p className="text-xs text-slate-500">{a.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={a.role === "admin" ? "default" : "secondary"}>{a.role}</Badge>
                    {a._id !== agent?.id && (
                      <button
                        onClick={() => removeAgent.mutate({ id: a._id })}
                        disabled={removeAgent.isPending}
                        className="text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="Supprimer cet agent"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function TeamSettingsPage() {
  return (
    <TicketStreamLayout>
      <TeamSettingsContent />
    </TicketStreamLayout>
  );
}
