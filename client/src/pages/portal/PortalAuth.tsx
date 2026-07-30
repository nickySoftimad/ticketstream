import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, HeadphonesIcon, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link, useLocation } from "wouter";

type Mode = "login" | "register";

interface PortalAuthProps {
  onSuccess?: () => void;
}

export default function PortalAuth({ onSuccess }: PortalAuthProps) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const login = trpc.customerAuth.login.useMutation({
    onSuccess: () => {
      utils.customerAuth.me.invalidate();
      utils.customerAuth.myTickets.invalidate();
      toast.success("Connexion réussie !");
      onSuccess?.();
      navigate("/support/tickets");
    },
    onError: (err) => toast.error(err.message),
  });

  const register = trpc.customerAuth.register.useMutation({
    onSuccess: () => {
      utils.customerAuth.me.invalidate();
      toast.success("Compte créé avec succès !");
      onSuccess?.();
      navigate("/support/tickets");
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
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-orange-50 flex flex-col">
      {/* Nav */}
      <nav className="bg-white border-b border-slate-100 px-6 py-4 flex items-center gap-3">
        <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
          <HeadphonesIcon className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-slate-800">TicketStream</span>
        <span className="text-slate-300 mx-1">|</span>
        <span className="text-slate-500 text-sm">Portail Client</span>
        <div className="ml-auto">
          <Link href="/support">
            <a className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-sky-600 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              Retour au portail
            </a>
          </Link>
        </div>
      </nav>

      {/* Auth card */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-xl border-slate-100">
          <CardHeader className="text-center pb-2">
            <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <HeadphonesIcon className="w-7 h-7 text-sky-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-slate-800">
              {mode === "login" ? "Connexion" : "Créer un compte"}
            </CardTitle>
            <CardDescription className="text-slate-500 mt-1">
              {mode === "login"
                ? "Accédez à vos tickets et historique de support"
                : "Créez un compte pour suivre vos demandes facilement"}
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
                  placeholder="jean@exemple.com"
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

            {/* Toggle mode */}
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

            {/* Divider */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center">
                Vous pouvez aussi{" "}
                <Link href="/support/tickets">
                  <a className="text-sky-600 hover:underline">suivre vos tickets sans compte</a>
                </Link>
                {" "}en entrant votre email.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
