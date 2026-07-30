import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ThumbsUp, ThumbsDown, Copy, Zap, AlertCircle } from "lucide-react";
import { useState } from "react";

/**
 * AISuggestionsPanel Component - TicketStream
 * Design: Warm Professional - AI-powered response suggestions
 * Features: Ticket analysis, suggested responses, confidence scores, feedback
 */
interface Suggestion {
  id: string;
  title: string;
  content: string;
  confidence: number;
  category: string;
  timeToResolve: string;
}

interface AISuggestionsPanelProps {
  ticketSubject: string;
  ticketDescription: string;
  onSelectSuggestion?: (suggestion: Suggestion) => void;
}

export default function AISuggestionsPanel({
  ticketSubject,
  ticketDescription,
  onSelectSuggestion,
}: AISuggestionsPanelProps) {
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>("SUG-001");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ [key: string]: "helpful" | "unhelpful" | null }>({});

  // Mock AI analysis - en production, ceci serait appelé via une API
  const suggestions: Suggestion[] = [
    {
      id: "SUG-001",
      title: "Réinitialisation de mot de passe",
      content: `Bonjour,

Merci de nous contacter. Je comprends que vous avez des difficultés à accéder à votre compte.

Voici les étapes pour réinitialiser votre mot de passe :
1. Cliquez sur "Mot de passe oublié" sur la page de connexion
2. Entrez votre adresse email
3. Vérifiez votre email pour le lien de réinitialisation
4. Créez un nouveau mot de passe sécurisé

Si vous ne recevez pas l'email, vérifiez votre dossier spam.

N'hésitez pas à nous contacter si vous avez d'autres questions.

Cordialement,
Équipe Support TicketStream`,
      confidence: 92,
      category: "Authentification",
      timeToResolve: "5 min",
    },
    {
      id: "SUG-002",
      title: "Vérification du compte",
      content: `Bonjour,

Merci de votre message. Pour résoudre ce problème, nous avons besoin de vérifier quelques informations :

1. Confirmez votre adresse email associée au compte
2. Vérifiez que vous utilisez le bon domaine (@example.com)
3. Assurez-vous que les majuscules/minuscules sont correctes

Une fois ces vérifications effectuées, vous devriez pouvoir accéder à votre compte.

Veuillez nous confirmer et nous vous aiderons davantage si nécessaire.

Cordialement,
Équipe Support TicketStream`,
      confidence: 78,
      category: "Authentification",
      timeToResolve: "10 min",
    },
    {
      id: "SUG-003",
      title: "Escalade technique",
      content: `Bonjour,

Merci de nous avoir contactés. Le problème que vous décrivez nécessite une investigation technique plus approfondie.

J'ai escaladé votre ticket à notre équipe technique spécialisée qui vous contactera dans les 2 heures.

Numéro de ticket : TKT-001
Priorité : Élevée

Nous nous excusons pour le désagrément et apprécions votre patience.

Cordialement,
Équipe Support TicketStream`,
      confidence: 65,
      category: "Technique",
      timeToResolve: "2h",
    },
  ];

  const currentSuggestion = suggestions.find((s) => s.id === selectedSuggestion);

  const handleCopy = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleFeedback = (id: string, isHelpful: boolean) => {
    setFeedback((prev) => ({
      ...prev,
      [id]: isHelpful ? "helpful" : "unhelpful",
    }));
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return "bg-green-100 text-green-700";
    if (confidence >= 70) return "bg-yellow-100 text-yellow-700";
    return "bg-orange-100 text-orange-700";
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 85) return "Très confiant";
    if (confidence >= 70) return "Confiant";
    return "Modéré";
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-orange-500" />
        <h3 className="text-lg font-semibold text-gray-900">Suggestions IA</h3>
        <Badge className="bg-orange-100 text-orange-700 text-xs">Bêta</Badge>
      </div>

      {/* Analysis Info */}
      <Card className="p-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
        <div className="flex gap-3">
          <Zap className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-orange-900">Analyse IA en cours</p>
            <p className="text-xs text-orange-800 mt-1">
              Notre IA a analysé le ticket et généré {suggestions.length} suggestions de réponses
              basées sur le contenu et l'historique.
            </p>
          </div>
        </div>
      </Card>

      {/* Suggestions List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {suggestions.map((suggestion) => (
          <Card
            key={suggestion.id}
            onClick={() => setSelectedSuggestion(suggestion.id)}
            className={`p-4 cursor-pointer transition-all duration-200 ${
              selectedSuggestion === suggestion.id
                ? "bg-sky-50 border-sky-300 shadow-md"
                : "hover:shadow-md hover:bg-gray-50 border-transparent"
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <h4 className="text-sm font-semibold text-gray-900 flex-1">{suggestion.title}</h4>
              <Badge className={getConfidenceColor(suggestion.confidence)}>
                {suggestion.confidence}%
              </Badge>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <Badge className="bg-sky-100 text-sky-700 text-xs">{suggestion.category}</Badge>
              <span className="text-xs text-gray-500">~{suggestion.timeToResolve}</span>
            </div>

            <p className="text-xs text-gray-600 line-clamp-2 mb-3">{suggestion.content}</p>

            {/* Feedback Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleFeedback(suggestion.id, true);
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedback[suggestion.id] === "helpful"
                    ? "bg-green-100 text-green-600"
                    : "text-gray-400 hover:text-green-600 hover:bg-green-50"
                }`}
                title="Utile"
              >
                <ThumbsUp className="w-4 h-4" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleFeedback(suggestion.id, false);
                }}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedback[suggestion.id] === "unhelpful"
                    ? "bg-red-100 text-red-600"
                    : "text-gray-400 hover:text-red-600 hover:bg-red-50"
                }`}
                title="Pas utile"
              >
                <ThumbsDown className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Selected Suggestion Details */}
      {currentSuggestion && (
        <Card className="p-4 bg-gradient-to-br from-sky-50 to-blue-50 border-sky-200">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">{currentSuggestion.title}</h4>
              <p className="text-xs text-gray-600 mt-1">
                Confiance : {getConfidenceLabel(currentSuggestion.confidence)}
              </p>
            </div>
            <button
              onClick={() => handleCopy(currentSuggestion.id, currentSuggestion.content)}
              className="p-2 hover:bg-sky-100 rounded-lg transition-colors"
              title="Copier"
            >
              {copiedId === currentSuggestion.id ? (
                <span className="text-xs text-green-600 font-medium">Copié !</span>
              ) : (
                <Copy className="w-4 h-4 text-sky-600" />
              )}
            </button>
          </div>

          <div className="bg-white rounded-lg p-3 mb-3 max-h-48 overflow-y-auto">
            <p className="text-sm text-gray-700 whitespace-pre-wrap font-mono text-xs leading-relaxed">
              {currentSuggestion.content}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={() => {
                onSelectSuggestion?.(currentSuggestion);
              }}
              className="flex-1 bg-sky-500 hover:bg-sky-600 text-white text-sm"
            >
              Utiliser cette réponse
            </Button>
            <Button
              variant="outline"
              className="flex-1 text-sm"
              onClick={() => {
                // Copier et ouvrir dans l'éditeur
                handleCopy(currentSuggestion.id, currentSuggestion.content);
              }}
            >
              Copier et modifier
            </Button>
          </div>

          {/* Confidence Info */}
          <div className="mt-3 p-2 bg-white rounded border border-sky-100 flex gap-2">
            <AlertCircle className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-sky-700">
              Cette suggestion a une confiance de {currentSuggestion.confidence}%. Vérifiez toujours
              le contenu avant d'envoyer.
            </p>
          </div>
        </Card>
      )}

      {/* AI Features Info */}
      <Card className="p-3 bg-blue-50 border-blue-200">
        <p className="text-xs text-blue-800">
          <strong>💡 Conseil :</strong> L'IA analyse le sujet, la description et le contexte du
          ticket pour proposer les meilleures réponses. Votre feedback nous aide à améliorer les
          suggestions.
        </p>
      </Card>
    </div>
  );
}
