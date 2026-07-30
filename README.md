<p align="center">
  <img src="https://img.shields.io/badge/TicketStream-SaaS%20Support-0ea5e9?style=for-the-badge&logo=lightning&logoColor=white" alt="TicketStream" />
</p>

<h1 align="center">TicketStream</h1>

<p align="center">
  Plateforme SaaS d'assistance client full-stack avec gestion de tickets, chat en direct, base de connaissances et suggestions de réponses par IA.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb" />
  <img src="https://img.shields.io/badge/tRPC-11-2596BE?style=flat&logo=trpc" />
  <img src="https://img.shields.io/badge/Socket.io-Realtime-010101?style=flat&logo=socket.io" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat&logo=typescript" />
  <img src="https://img.shields.io/badge/Tests-17%2F17-22c55e?style=flat&logo=vitest" />
</p>

---

## Présentation

TicketStream est une interface SaaS complète pour les équipes de support client. Elle centralise la gestion des tickets, le chat en direct et la base de connaissances dans une seule application, avec une couche d'intelligence artificielle qui génère des suggestions de réponses contextuelles pour accélérer le travail des agents.

L'application comprend deux interfaces distinctes partageant la même base de données MongoDB Atlas :

- **Interface agent** — tableau de bord, file d'attente de tickets, chat en direct, base de connaissances interne
- **Portail client** — soumission de tickets, suivi, réponse, base de connaissances publique, widget de chat flottant

---

## Fonctionnalités

### Interface Agent (`/`)

| Fonctionnalité | Description |
|---|---|
| **Tableau de bord** | Métriques en temps réel : tickets ouverts, en attente, résolus, critiques |
| **File d'attente de tickets** | Filtres par statut et priorité, badges colorés (Critique / Haute / Moyenne / Basse) |
| **Vue fil de discussion** | Historique des messages, notes internes (visibles agents uniquement), réponse publique |
| **Suggestions IA** | Analyse du ticket via LLM, 3 suggestions avec score de confiance et temps estimé |
| **Chat en direct** | Sessions Socket.io en temps réel, indicateur de frappe, badge conversations non lues |
| **Base de connaissances** | Articles avec recherche full-text, filtres par catégorie, compteur de vues |

### Portail Client (`/support`)

| Fonctionnalité | Description |
|---|---|
| **Accueil** | Hero avec recherche, catégories de support, articles populaires |
| **Nouveau ticket** | Formulaire complet avec pré-remplissage si connecté, email de confirmation automatique |
| **Mes tickets** | Suivi par email, fil de conversation, évaluation par étoiles |
| **Base de connaissances** | Version publique des articles avec filtres |
| **Widget de chat** | Bulle flottante Socket.io, indicateur de frappe agent, badge messages non lus |
| **Authentification** | Inscription / connexion optionnelle, session JWT 7 jours |

### Notifications Email (Resend)

- Email de confirmation à la soumission d'un ticket (template HTML responsive)
- Email de notification quand un agent répond (avec lien direct vers le ticket)

### Notifications Push Navigateur (Web Push API)

- Bouton d'activation dans le header agent (icône cloche)
- Notifications envoyées aux agents lors d'un nouveau ticket, d'une réponse client, ou d'un nouveau message de chat
- Fonctionne hors ligne / onglet fermé grâce au service worker (`client/public/sw.js`)
- Nécessite une paire de clés VAPID (`npx web-push generate-vapid-keys`) — sans clés, les envois sont simulés (log console)

---

## Architecture

```
ticketstream/
├── client/                         # Frontend React 19 + Vite
│   └── src/
│       ├── pages/
│       │   ├── DashboardPage.tsx        # Tableau de bord agent
│       │   ├── TicketsPage.tsx          # File d\'attente + panneau IA
│       │   ├── ChatPage.tsx             # Chat en direct agent (Socket.io)
│       │   ├── KnowledgePage.tsx        # Base de connaissances interne
│       │   └── portal/                  # Portail client public
│       │       ├── PortalHome.tsx           # Accueil + recherche
│       │       ├── PortalNewTicket.tsx       # Formulaire de soumission
│       │       ├── PortalMyTickets.tsx       # Suivi des tickets
│       │       ├── PortalKnowledge.tsx       # Articles publics
│       │       └── PortalAuth.tsx            # Connexion / Inscription
│       ├── components/
│       │   ├── TicketStreamLayout.tsx   # Layout sidebar agent
│       │   ├── ChatWidget.tsx           # Widget chat flottant client
│       │   └── ui/                      # shadcn/ui components
│       ├── contexts/
│       │   └── CustomerAuthContext.tsx  # Contexte auth client JWT
│       └── hooks/
│           └── useSocket.ts             # Hook Socket.io
│
├── server/
│   ├── models.ts                   # Modèles Mongoose
│   │                               #   Ticket, Message, KnowledgeArticle
│   │                               #   ChatSession, AISuggestion, CustomerAccount
│   ├── mongo.ts                    # Connexion MongoDB Atlas (singleton)
│   ├── email.ts                    # Helper Resend (templates HTML)
│   ├── routers/
│   │   ├── tickets.ts              # CRUD tickets + envoi emails agent
│   │   ├── knowledge.ts            # CRUD articles de la base de connaissances
│   │   ├── chat.ts                 # Sessions de chat en direct
│   │   ├── ai.ts                   # Suggestions LLM (Gemini + cache)
│   │   ├── portal.ts               # Procédures publiques portail client
│   │   ├── customerAuth.ts         # Auth client (register/login/logout/me)
│   │   └── push.ts                 # Notifications Web Push (subscribe/unsubscribe)
│   └── _core/                      # Infra serveur (tRPC, LLM Gemini, Vite dev server)
│
├── shared/                         # Types et constantes partagés
├── .env.example                    # Template des variables d\'environnement
└── todo.md                         # Suivi des fonctionnalités implémentées
```

### Stack technique

| Couche | Technologie | Version |
|---|---|---|
| Frontend | React + TypeScript + Vite | 19 / 5.9 / 7 |
| Styles | Tailwind CSS + shadcn/ui | 4 |
| Backend | Node.js + Express | 22 / 4 |
| API | tRPC (end-to-end typesafe) | 11 |
| Temps réel | Socket.io | 4 |
| Base de données | MongoDB Atlas (Mongoose) | 8 |
| IA / LLM | Google Gemini (API gratuite) | 2.0 Flash |
| Email | Resend | 4 |
| Tests | Vitest | 2 |
| Routing frontend | Wouter | 3 |

---

## Installation

### Prérequis

- Node.js 22+
- pnpm 10+
- Un cluster MongoDB Atlas (gratuit sur [cloud.mongodb.com](https://cloud.mongodb.com))
- Un compte Resend (optionnel, pour les emails — [resend.com](https://resend.com))

### 1. Cloner le dépôt

```bash
git clone https://github.com/nicky202/ticketstream.git
cd ticketstream
```

### 2. Installer les dépendances

```bash
pnpm install
```

### 3. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditez `.env` et renseignez au minimum :

```bash
# Connexion MongoDB Atlas (obligatoire)
MONGODB_URI=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/ticketstream?retryWrites=true&w=majority

# Clé JWT pour les sessions (obligatoire)
JWT_SECRET=$(openssl rand -base64 32)

# Email transactionnel (optionnel — simulé si absent)
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# IA (optionnel — suggestions génériques si absent)
GEMINI_API_KEY=votre-cle-gemini
```

Consultez `.env.example` pour la description complète de chaque variable.

### 4. Lancer en développement

```bash
pnpm dev
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

---

## Commandes disponibles

| Commande | Description |
|---|---|
| `pnpm dev` | Serveur de développement avec hot-reload (Vite + tsx watch) |
| `pnpm build` | Build de production (client Vite + serveur esbuild) |
| `pnpm start` | Démarrer le serveur de production (`dist/index.js`) |
| `pnpm test` | Lancer les tests Vitest |
| `pnpm check` | Vérification TypeScript sans émission |
| `pnpm format` | Formatage Prettier sur tout le projet |

---

## Configuration MongoDB Atlas

1. Créez un compte sur [cloud.mongodb.com](https://cloud.mongodb.com)
2. Créez un cluster gratuit **M0 Sandbox** (512 MB, gratuit à vie)
3. Dans **Database Access** → créez un utilisateur avec mot de passe
4. Dans **Network Access** → autorisez `0.0.0.0/0` (toutes les IPs)
5. Dans **Connect** → **Drivers** → copiez l'URI de connexion
6. Remplacez `<password>` par votre mot de passe et ajoutez `/ticketstream` comme nom de base de données

```
mongodb+srv://ticketstream-admin:MON_MOT_DE_PASSE@cluster0.xxxxx.mongodb.net/ticketstream?retryWrites=true&w=majority&appName=Cluster0
```

---

## Configuration Resend (emails)

1. Créez un compte sur [resend.com](https://resend.com)
2. Générez une clé API dans **API Keys**
3. Ajoutez `RESEND_API_KEY=re_xxxx` dans votre `.env`

> **Note :** Sans clé Resend configurée, les emails sont simulés (log console uniquement). L'application fonctionne normalement dans tous les autres aspects.

---

## Fonctionnalité IA

Le panneau de suggestions IA est accessible dans la vue détaillée d'un ticket via le bouton **"Suggestions IA"**. Le système :

1. Analyse le sujet, la description et la priorité du ticket
2. Appelle l'API Google Gemini (gratuite — [ai.google.dev](https://ai.google.dev)) avec un prompt structuré
3. Retourne 3 suggestions de réponses avec score de confiance, catégorie et temps estimé
4. Met en cache les résultats 10 minutes pour éviter les appels LLM répétés
5. Persiste le feedback agent (pouce haut/bas) en base MongoDB

> **Note :** Sans `GEMINI_API_KEY` configurée, le système retombe automatiquement sur 3 suggestions génériques prédéfinies.

---

## Routes de l'application

| Route | Interface | Description |
|---|---|---|
| `/` | Agent | Tableau de bord avec métriques |
| `/tickets` | Agent | File d'attente de tickets |
| `/chat` | Agent | Chat en direct Socket.io |
| `/knowledge` | Agent | Base de connaissances interne |
| `/support` | Client | Accueil du portail |
| `/support/new` | Client | Formulaire de nouveau ticket |
| `/support/tickets` | Client | Suivi des tickets par email |
| `/support/knowledge` | Client | Articles publics |
| `/support/auth` | Client | Connexion / Inscription |
---

## API tRPC — Procédures disponibles

> **Note :** Toutes les procédures marquées **(agent)** requièrent une session agent valide (cookie `ts_agent`) — voir `agentAuth` ci-dessous.

### AgentAuth
- `agentAuth.login` — Connexion + cookie JWT (public)
- `agentAuth.logout` — Déconnexion (public)
- `agentAuth.me` — Profil de l'agent connecté (public)
- `agentAuth.register` — Créer un compte agent (**admin uniquement**)
- `agentAuth.list` — Lister les comptes agents (**admin uniquement**)
- `agentAuth.remove` — Supprimer un compte agent (**admin uniquement**)

> Le premier compte (admin) est créé automatiquement au démarrage du serveur depuis `AGENT_ADMIN_EMAIL`/`AGENT_ADMIN_PASSWORD` (voir `server/seedAdmin.ts`). Un admin peut ensuite gérer l'équipe depuis `/settings/team`.

### Tickets (agent)
- `tickets.list` — Liste avec filtres (statut, priorité, recherche)
- `tickets.getById` — Détail d'un ticket avec messages
- `tickets.create` — Créer un ticket + email de confirmation
- `tickets.updateStatus` — Changer le statut
- `tickets.addMessage` — Ajouter un message ou note interne + email agent

### Knowledge (agent)
- `knowledge.list` — Articles avec recherche et filtre catégorie
- `knowledge.getById` — Détail d'un article
- `knowledge.create` / `update` / `delete` — CRUD complet

### AI (agent)
- `ai.generateSuggestions` — Générer 3 suggestions de réponse via Gemini
- `ai.recordFeedback` — Enregistrer le feedback sur une suggestion
- `ai.getSuggestions` — Récupérer les suggestions déjà générées pour un ticket

### Push (agent)
- `push.publicKey` — Récupérer la clé publique VAPID
- `push.subscribe` / `push.unsubscribe` — Gérer l'abonnement aux notifications navigateur

### Portal (client public)
- `portal.submitTicket` — Soumettre un ticket + email de confirmation
- `portal.getMyTickets` — Tickets par email
- `portal.getTicketById` — Détail d'un ticket client
- `portal.replyToTicket` — Répondre à un ticket
- `portal.rateTicket` — Évaluer la résolution (1-5 étoiles)
- `portal.listArticles` — Articles publics avec recherche
- `portal.startChat` / `sendChatMessage` — Sessions de chat

### CustomerAuth (client)
- `customerAuth.register` — Créer un compte client
- `customerAuth.login` — Connexion + cookie JWT
- `customerAuth.logout` — Déconnexion
- `customerAuth.me` — Profil du client connecté

---

## Tests

```bash
pnpm test
```

La suite de tests couvre les routers métier, répartie sur 3 fichiers :

| Fichier | Couverture |
|---|---|
| `server/ticketstream.test.ts` | Tickets router, Knowledge router, AI router |
| `server/portal.test.ts` | Portal router (submit, track, reply, chat) |
| `server/mongo.test.ts` | Connexion MongoDB Atlas live (nécessite `MONGODB_URI`) |

---

## Déploiement

Application standalone, déployable sur n'importe quel hébergeur Node.js (Railway, Render, Fly.io, VPS...) :

```bash
# Build de production
pnpm build

# Variables d'environnement requises en production
# Voir .env.example pour la liste complète
NODE_ENV=production
PORT=3000
MONGODB_URI=...
JWT_SECRET=...

pnpm start
```

---

## Palette de couleurs

| Rôle | Couleur | Hex |
|---|---|---|
| Primaire (bleu ciel) | Actions, liens, focus | `#0EA5E9` |
| Accent (orange) | Alertes critiques, CTA | `#F97316` |
| Succès | Tickets résolus, confirmations | `#22C55E` |
| Fond | Interface principale | `#FFFFFF` |
| Fond secondaire | Sidebar, cartes | `#F8FAFC` |
| Texte principal | Titres, contenu | `#0F172A` |
| Texte secondaire | Métadonnées, labels | `#64748B` |

---

## Licence

MIT — Libre d'utilisation, modification et distribution.
