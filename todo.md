# TicketStream - TODO

## Architecture Full-Stack
- [x] Backend Node.js/Express avec tRPC
- [x] Connexion MongoDB Atlas avec Mongoose
- [x] Modèles Mongoose : Ticket, KnowledgeArticle, AISuggestion, ChatSession
- [x] Routers tRPC : tickets, knowledge, ai, chat
- [x] Seed de données de démonstration

## Interface Frontend
- [x] Layout TicketStream avec sidebar persistant
- [x] Header avec logo, recherche et notifications
- [x] Navigation : Tableau de bord, Tickets, Chat, Base de connaissances
- [x] Footer avec liens Documentation API, Webhooks, Statut du service

## Tableau de bord
- [x] Métriques en temps réel depuis MongoDB (tickets ouverts, en attente, résolus, critiques)
- [x] Tickets récents ouverts avec badges de priorité
- [x] Statistiques rapides (résolus aujourd'hui, en attente, escaladés)
- [x] Bouton "Charger données démo" pour le seed

## Gestion de Tickets
- [x] File d'attente avec filtres par statut (Tous, Ouvert, En attente, Résolu)
- [x] Badges de priorité colorés (Critique, Haute, Moyenne, Basse)
- [x] Vue détaillée avec fil de discussion
- [x] Notes internes (visibles uniquement par l'équipe)
- [x] Réponse publique vs note interne
- [x] Bouton "Résoudre" pour changer le statut
- [x] Création de nouveaux tickets

## Fonctionnalité IA
- [x] Analyse du contenu du ticket via LLM (Google Gemini, gratuit)
- [x] Génération de 3 suggestions de réponses contextuelles
- [x] Score de confiance par suggestion (%)
- [x] Catégorie et temps de résolution estimé
- [x] Aperçu complet de la suggestion sélectionnée
- [x] Bouton "Utiliser cette réponse" (insère dans l'éditeur)
- [x] Copier la suggestion dans le presse-papiers
- [x] Feedback (pouce haut/bas) persisté en MongoDB
- [x] Cache des suggestions (10 minutes) pour éviter les appels LLM répétés

## Chat en Direct
- [x] Liste des conversations avec statuts (Actif, En attente, Fermé)
- [x] Interface de messagerie
- [x] Avatars et indicateurs de statut

## Base de Connaissances
- [x] Navigateur d'articles avec recherche full-text
- [x] Filtres par catégorie (dynamiques depuis MongoDB)
- [x] Compteur de vues par article
- [x] Vue détaillée de l'article sélectionné
- [x] 6 articles de démonstration

## Tests
- [x] Tests Vitest pour tickets router (list, metrics)
- [x] Tests Vitest pour knowledge router (list, search)
- [x] Tests Vitest pour AI router (generateSuggestions, recordFeedback, getSuggestions)
- [x] Test de connexion MongoDB Atlas
- [ ] Tests côté client (aucun existant)

## Portail Client Public
- [x] Router tRPC `portal` avec procédures publiques (submit, track, reply, chat)
- [x] Page d'accueil portail `/support`
- [x] Formulaire de soumission de ticket `/support/new`
- [x] Page suivi des tickets `/support/tickets` (par email)
- [x] Page détail ticket client `/support/tickets/:id`
- [x] Base de connaissances publique `/support/knowledge`
- [x] Widget de chat flottant (composant réutilisable)
- [x] Navigation et layout portail client (sans sidebar agent)
- [x] Routes publiques enregistrées dans App.tsx
- [x] Tests Vitest pour le router portal

## Notifications Email (Resend)
- [x] Installer le SDK Resend
- [x] Configurer la clé API Resend dans les secrets
- [x] Créer le helper server/email.ts avec sendTicketReply() et sendTicketCreated()
- [x] Déclencher l'email lors de la réponse agent (router tickets)
- [x] Déclencher l'email lors de la réponse client (router portal)
- [x] Template HTML email avec lien direct vers le ticket

## Chat Temps Réel (Socket.io)
- [x] Installer socket.io côté serveur et client
- [x] Intégrer Socket.io dans server/_core/index.ts
- [x] Créer le hook useSocket.ts côté client
- [x] Mettre à jour ChatPage (agent) avec rooms Socket.io par session
- [x] Mettre à jour ChatWidget (client) avec connexion Socket.io
- [x] Indicateur de nouvelles conversations non lues dans la sidebar
- [x] Indicateur "en train d'écrire..." dans le chat

## Authentification Client Optionnelle
- [x] Modèle Mongoose CustomerAccount (email, passwordHash, name, createdAt)
- [x] Routes tRPC portal : register, login, logout, me
- [x] Page /support/auth (login + register unifiés)
- [x] Stockage de la session client (JWT cookie)
- [x] Pré-remplissage automatique des formulaires si connecté
- [x] Lien "Connexion / Mon compte" dans le header du portail
- [x] Indicateur de messages non lus dans le widget de chat (badge rouge sur le bouton flottant)
- [x] Notifications push navigateur via Web Push API (service worker + permission)
  - Service worker `client/public/sw.js`, hook `usePushNotifications`, bouton Bell dans `Header.tsx`
  - Router tRPC `push` (publicKey, subscribe, unsubscribe), modèle Mongo `PushSubscription`
  - Déclenché sur : nouveau ticket (agent + portail), réponse client à un ticket, nouveau message chat client
  - Nécessite `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY` (voir `.env.example`) — sans clés, push simulées (log uniquement)

## Authentification Agent
- [x] Modèle Mongoose AgentAccount (email, passwordHash, name, role)
- [x] Router tRPC `agentAuth` (register/login/logout/me) — cookie JWT httpOnly `ts_agent`
- [x] Nouvelle procédure tRPC `agentProcedure` — gate tickets/knowledge/ai/chat/push derrière une session agent valide
- [x] Page `/AgentAuth` (login + register) affichée automatiquement si non connecté
- [x] `TicketStreamLayout` vérifie la session et affiche le nom de l'agent + déconnexion
- [x] Middleware `cookie-parser` ajouté (nécessaire pour lire les cookies agent/client)
- [x] Seed automatique du compte admin au démarrage (`AGENT_ADMIN_EMAIL`/`AGENT_ADMIN_PASSWORD`)
- [x] Inscription agent fermée au public — réservée aux admins (`agentAuth.register` = adminProcedure)
- [x] Page `/settings/team` — l'admin crée/liste/supprime des comptes agents
- [x] Rate limiting sur `agentAuth.login`/`customerAuth.login` (10 tentatives / 15 min par IP, `express-rate-limit`)

## Retrait de l'infrastructure Manus
- [x] Suppression de l'OAuth Manus + MySQL/Drizzle (code mort, aucune page ne s'y référait réellement)
- [x] Remplacement de `invokeLLM` (Manus Forge) par un appel direct à l'API Google Gemini (gratuite)
- [x] Nettoyage vite.config.ts, package.json, main.tsx, index.html (plugins/scripts/deps Manus retirés)
- [x] Le portail client garde son auth JWT indépendante (`customerAuth.ts`), inchangée
- [x] Voir `CLAUDE.md` pour le détail des fichiers supprimés
