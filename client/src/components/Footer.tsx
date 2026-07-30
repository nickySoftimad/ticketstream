import { Github, ExternalLink } from "lucide-react";

/**
 * Footer Component - TicketStream
 * Design: Warm Professional - Footer with API documentation links
 * Features: Links, documentation, API reference, social links
 */
export default function Footer() {
  return (
    <footer className="bg-white border-t border-sky-100 mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-4">TicketStream</h3>
            <p className="text-sm text-gray-600">
              Plateforme SaaS moderne pour la gestion d'assistance et du support client.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Produit</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Fonctionnalités
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Tarification
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Sécurité
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Statut du service
                </a>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Ressources</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="#"
                  className="text-sm text-gray-600 hover:text-sky-600 transition-colors flex items-center gap-1"
                >
                  Documentation
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm text-gray-600 hover:text-sky-600 transition-colors flex items-center gap-1"
                >
                  API Reference
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm text-gray-600 hover:text-sky-600 transition-colors flex items-center gap-1"
                >
                  Guides d'intégration
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-sm text-gray-600 hover:text-sky-600 transition-colors flex items-center gap-1"
                >
                  Webhooks
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-4">Support</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Centre d'aide
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Statut
                </a>
              </li>
              <li>
                <a href="#" className="text-sm text-gray-600 hover:text-sky-600 transition-colors">
                  Communauté
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* API Documentation Section */}
        <div className="bg-gradient-to-r from-sky-50 to-sky-100 rounded-lg p-6 mb-8 border border-sky-200">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold text-sky-900 mb-2">📚 Documentation API</h3>
              <p className="text-sm text-sky-800 mb-4">
                Intégrez TicketStream dans vos applications avec notre API RESTful complète.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="#"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Lire la documentation
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href="#"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-sky-50 text-sky-600 text-sm font-medium rounded-lg border border-sky-200 transition-colors"
                >
                  Exemples de code
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div className="hidden md:block">
              <code className="text-xs text-sky-700 bg-white p-3 rounded-lg border border-sky-200 font-mono">
                {`GET /api/v1/tickets
Authorization: Bearer token
Content-Type: application/json`}
              </code>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-sky-100 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm text-gray-600">
            © 2024 TicketStream. Tous droits réservés.
          </p>
          <div className="flex items-center gap-4 mt-4 md:mt-0">
            <a
              href="#"
              className="text-sm text-gray-600 hover:text-sky-600 transition-colors"
            >
              Confidentialité
            </a>
            <a
              href="#"
              className="text-sm text-gray-600 hover:text-sky-600 transition-colors"
            >
              Conditions
            </a>
            <a
              href="#"
              className="text-sm text-gray-600 hover:text-sky-600 transition-colors"
            >
              Cookies
            </a>
            <a
              href="#"
              className="p-2 text-gray-600 hover:text-sky-600 transition-colors"
              title="GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
