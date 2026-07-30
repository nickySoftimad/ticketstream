import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Zap, Eye, EyeOff } from "lucide-react";

type Mode = "login" | "register";

export default function AgentAuth() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const utils = trpc.useUtils();

  const login = trpc.agentAuth.login.useMutation({
    onSuccess: () => {
      utils.agentAuth.me.invalidate();
      toast.success("Connexion réussie !");
    },
    onError: (err) => toast.error(err.message),
  });

  const register = trpc.agentAuth.register.useMutation({
    onSuccess: () => {
      utils.agentAuth.me.invalidate();
      toast.success("Compte agent créé avec succès !");
    },
    onError: (err) => toast.error(err.message),
  });

  const isPending = login.isPending || register.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      login.mutate({ email, password });
    } else {
      if (!name.trim()) {
        toast.error("Le nom est requis.");
        return;
      }
      register.mutate({ name, email, password });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-orange-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md shadow-xl border-slate-100">
        <CardHeader className="text-center pb-2">
          <div className="w-14 h-14 bg-sky-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Zap className="w-7 h-7 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-800">
            {mode === "login" ? "Connexion agent" : "Créer un compte agent"}
          </CardTitle>
          <CardDescription className="text-slate-500 mt-1">
            {mode === "login"
              ? "Accédez au tableau de bord TicketStream"
              : "Créez un compte pour rejoindre l'équipe support"}
          </CardDescription>
        </CardHeader>

        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-1.5">
                  Nom complet
                </label>
                <Input
                  placeholder="Jean Dupont"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-11"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Adresse email
              </label>
              <Input
                type="email"
                placeholder="agent@ticketstream.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder={mode === "register" ? "Minimum 6 caractères" : "Votre mot de passe"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={mode === "register" ? 6 : undefined}
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-sky-500 hover:bg-sky-600 text-white font-medium mt-2"
              disabled={isPending}
            >
              {isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" />
                {mode === "login" ? "Connexion..." : "Création..."}</>
              ) : (
                mode === "login" ? "Se connecter" : "Créer mon compte"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-500">
              {mode === "login" ? "Pas encore de compte ?" : "Déjà un compte ?"}
              {" "}
              <button
                onClick={() => setMode(mode === "login" ? "register" : "login")}
                className="text-sky-600 font-medium hover:text-sky-700 transition-colors"
              >
                {mode === "login" ? "S'inscrire" : "Se connecter"}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
