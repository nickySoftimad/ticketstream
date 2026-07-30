import { Card } from "@/components/ui/card";
import { TrendingUp, Clock, AlertCircle, CheckCircle } from "lucide-react";

/**
 * Dashboard Component - TicketStream
 * Design: Warm Professional - Elevated cards with sky blue accents
 * Features: Key metrics, response time, ticket volume, resolution rate
 */
export default function Dashboard() {
  const metrics = [
    {
      title: "Tickets ouverts",
      value: "24",
      icon: AlertCircle,
      color: "bg-orange-50",
      textColor: "text-orange-600",
      trend: "+3 cette semaine",
    },
    {
      title: "Temps de réponse moyen",
      value: "2h 15m",
      icon: Clock,
      color: "bg-sky-50",
      textColor: "text-sky-600",
      trend: "-15 min vs semaine dernière",
    },
    {
      title: "Taux de résolution",
      value: "94%",
      icon: CheckCircle,
      color: "bg-green-50",
      textColor: "text-green-600",
      trend: "+2% vs semaine dernière",
    },
    {
      title: "Volume de tickets",
      value: "156",
      icon: TrendingUp,
      color: "bg-purple-50",
      textColor: "text-purple-600",
      trend: "+12 cette semaine",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Tableau de bord</h2>
        <p className="text-gray-600 mt-2">Bienvenue sur TicketStream. Voici vos métriques clés.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card
              key={index}
              className="p-6 hover:shadow-lg transition-shadow duration-300 cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{metric.value}</p>
                  <p className="text-xs text-gray-500 mt-3">{metric.trend}</p>
                </div>
                <div className={`${metric.color} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-6 h-6 ${metric.textColor}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart Placeholder */}
        <Card className="lg:col-span-2 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activité cette semaine</h3>
          <div className="h-64 bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 font-medium">Graphique d'activité</p>
              <p className="text-sm text-gray-400 mt-1">Données en temps réel</p>
            </div>
          </div>
        </Card>

        {/* Quick Stats */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistiques rapides</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-sky-100">
              <span className="text-sm text-gray-600">Résolus aujourd'hui</span>
              <span className="font-semibold text-sky-600">12</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-sky-100">
              <span className="text-sm text-gray-600">En attente</span>
              <span className="font-semibold text-orange-600">8</span>
            </div>
            <div className="flex justify-between items-center pb-3 border-b border-sky-100">
              <span className="text-sm text-gray-600">Escaladés</span>
              <span className="font-semibold text-red-600">2</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Satisfaction</span>
              <span className="font-semibold text-green-600">4.8/5</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
