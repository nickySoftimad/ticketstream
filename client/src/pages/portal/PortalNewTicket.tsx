import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import {
  ArrowLeft,
  CheckCircle2,
  TicketIcon,
  Loader2,
  HeadphonesIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const categories = [
  "Authentification",
  "Facturation",
  "Technique",
  "Remboursement",
  "Général",
  "Autre",
] as const;

const priorities = [
  { value: "low", label: "Faible — Question générale" },
  { value: "medium", label: "Normale — Problème courant" },
  { value: "high", label: "Urgente — Bloque mon activité" },
] as const;

export default function PortalNewTicket() {
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState<{ ticketId: string; email: string } | null>(null);
  const { customer } = useCustomerAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    category: "" as (typeof categories)[number] | "",
    priority: "medium" as "low" | "medium" | "high",
    description: "",
  });

  // Pre-fill name and email if customer is logged in
  useEffect(() => {
    if (customer) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || customer.name,
        email: prev.email || customer.email,
      }));
    }
  }, [customer]);

  const submit = trpc.portal.submitTicket.useMutation({
    onSuccess: (data) => {
      setSubmitted({ ticketId: data.ticketId, email: form.email });
    },
    onError: (err) => {
      toast.error(err.message || "Erreur lors de la soumission");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category) {
      toast.error("Veuillez sélectionner une catégorie");
      return;
    }
    submit.mutate({
      name: form.name,
      email: form.email,
      subject: form.subject,
      category: form.category as (typeof categories)[number],
      priority: form.priority,
      description: form.description,
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Ticket soumis !</h2>
          <p className="text-gray-500 mb-2">
            Votre demande a été enregistrée avec le numéro :
          </p>
          <div className="inline-block bg-sky-50 text-sky-700 font-mono font-bold text-lg px-4 py-2 rounded-lg mb-6">
            {submitted.ticketId}
          </div>
          <p className="text-sm text-gray-500 mb-8">
            Notre équipe vous répondra dans les plus brefs délais. Vous pouvez suivre l'avancement de votre demande depuis votre espace tickets.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              className="bg-sky-500 hover:bg-sky-600 w-full"
              onClick={() => navigate(`/support/tickets?email=${encodeURIComponent(submitted.email)}`)}
            >
              Voir mes tickets
            </Button>
            <Button variant="outline" className="w-full" onClick={() => navigate("/support")}>
              Retour à l'accueil
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/support">
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Link>
          <div className="flex items-center gap-2">
            <HeadphonesIcon className="w-5 h-5 text-sky-500" />
            <span className="font-semibold text-gray-800">Nouveau ticket</span>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center">
              <TicketIcon className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">Soumettre une demande</h1>
              <p className="text-sm text-gray-500">Notre équipe vous répondra sous 24h</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name + Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Votre nom *</Label>
                <Input
                  id="name"
                  placeholder="Marie Dupont"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Adresse email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="marie@exemple.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <Label htmlFor="subject">Sujet *</Label>
              <Input
                id="subject"
                placeholder="Résumez votre problème en une phrase"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
              />
            </div>

            {/* Category + Priority */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Catégorie *</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priorité</Label>
                <Select
                  value={form.priority}
                  onValueChange={(v) => setForm({ ...form, priority: v as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description détaillée *</Label>
              <Textarea
                id="description"
                placeholder="Décrivez votre problème en détail : quand cela s'est produit, ce que vous avez essayé, les messages d'erreur éventuels..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="min-h-[140px] resize-none"
                required
              />
              <p className="text-xs text-gray-400">{form.description.length} caractères</p>
            </div>

            {/* Submit */}
            <div className="flex items-center gap-4 pt-2">
              <Button
                type="submit"
                className="bg-sky-500 hover:bg-sky-600 flex-1"
                disabled={submit.isPending}
              >
                {submit.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Envoi en cours...
                  </>
                ) : (
                  "Soumettre le ticket"
                )}
              </Button>
              <Link href="/support">
                <Button type="button" variant="outline">Annuler</Button>
              </Link>
            </div>
          </form>
        </div>

        {/* Tips */}
        <div className="mt-6 p-5 bg-sky-50 rounded-xl border border-sky-100">
          <p className="text-sm font-medium text-sky-800 mb-2">💡 Conseils pour une réponse rapide</p>
          <ul className="text-sm text-sky-700 space-y-1">
            <li>• Indiquez les étapes exactes pour reproduire le problème</li>
            <li>• Mentionnez votre navigateur et système d'exploitation</li>
            <li>• Incluez les messages d'erreur complets</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
