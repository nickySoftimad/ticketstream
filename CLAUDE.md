# CLAUDE.md

Guide pour travailler efficacement sur TicketStream (plateforme SaaS de support client).

## Vue d'ensemble

Deux interfaces partagent la même base MongoDB :
- **Agent** (`/`, `/tickets`, `/chat`, `/knowledge`) — dashboard, tickets, IA, chat, knowledge base interne
- **Portail client** (`/support/*`) — soumission/suivi de tickets, chat flottant, knowledge base publique, auth JWT optionnelle

Voir `README.md` pour la présentation complète et `todo.md` pour l'état des fonctionnalités.

## Stack

React 19 + Vite + Tailwind + shadcn/ui (client) · Express + tRPC 11 (serveur) · MongoDB Atlas/Mongoose (toute la donnée : tickets, articles, chat, comptes clients, abonnements push) · Socket.io (temps réel) · Google Gemini (suggestions IA, gratuit) · Resend (email) · Web Push (notifications navigateur) · Wouter (routing client).

Application 100% standalone — **aucune dépendance à une plateforme tierce** (l'infrastructure Manus initiale — OAuth, MySQL/Drizzle, LLM Forge — a été entièrement retirée, voir section Historique).

## Architecture serveur

- `server/routers.ts` combine `systemRouter` (health check) + les routers métier (`tickets`, `knowledge`, `ai`, `chat`, `portal`, `customerAuth`, `agentAuth`, `push`) en un seul `appRouter` monté sur `/api/trpc`.
- Pattern tRPC : `publicProcedure` (aucune auth, utilisé par `portal`/`customerAuth`) vs `agentProcedure` (requiert un cookie de session agent valide, sinon `UNAUTHORIZED` — utilisé par `tickets`, `knowledge`, `ai`, `chat`, `push`).
- Auth agent : cookie JWT httpOnly `ts_agent` (voir `server/routers/agentAuth.ts`). Pas d'inscription publique — le premier compte (admin) est créé au démarrage du serveur via `server/seedAdmin.ts` depuis `AGENT_ADMIN_EMAIL`/`AGENT_ADMIN_PASSWORD`. Ensuite seul un admin peut créer/lister/supprimer des agents (`agentAuth.register`/`list`/`remove` sont `adminProcedure`), depuis la page `/settings/team`.
- Auth client portail : cookie JWT httpOnly `ts_customer` (voir `server/routers/customerAuth.ts`), totalement indépendante de l'auth agent.
- Le chat temps réel **ne passe pas par tRPC** : namespace Socket.io séparé (`/api/socket.io`), persistance directe dans MongoDB (`ChatSession`).
- Modèles Mongo dans `server/models.ts` : `Ticket`, `KnowledgeArticle`, `AISuggestion`, `ChatSession`, `CustomerAccount`, `PushSubscription`.
- `server/_core/llm.ts` appelle l'API Google Gemini (`GEMINI_API_KEY`) avec une interface compatible OpenAI-style (`invokeLLM`) pour rester simple à utiliser depuis `server/routers/ai.ts`. Sans clé configurée, l'IA retombe sur des suggestions génériques codées en dur.
- `server/push.ts` + `server/routers/push.ts` gèrent les notifications Web Push (VAPID). Sans clés `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`, les envois sont simulés en log uniquement.

## Lancer le projet

```bash
pnpm install
cp .env.example .env   # renseigner MONGODB_URI, JWT_SECRET au minimum
pnpm dev
```

- Les scripts `dev`/`start` utilisent `cross-env` pour être compatibles Windows/macOS/Linux.
- `pnpm.patchedDependencies` patche `wouter@3.7.1` (voir `patches/wouter@3.7.1.patch`) — attention en cas de upgrade de wouter.
- Package manager pinné via `packageManager` — éviter npm/yarn (lockfile drift).

## Tests

`pnpm test` (Vitest) — ne couvre que `server/**/*.test.ts` (tickets, knowledge, ai, portal, connexion Mongo). **Pas de tests côté client.** Le test `mongo.test.ts` nécessite un vrai `MONGODB_URI` dans l'environnement pour passer.

## Conventions du projet

- Commentaires et contenu généré (README, todo.md) en français — rester cohérent.
- shadcn/ui pour tout nouveau composant UI, pas de nouvelle lib de composants.
- Palette : bleu ciel `#0EA5E9` (primaire), orange `#F97316` (accent/urgence), voir README pour la palette complète.
- Garder `todo.md` à jour quand une fonctionnalité listée est complétée.

## Historique — retrait de l'infrastructure Manus

Ce projet a été initialement généré sur la plateforme Manus, avec une couche `server/_core/` platform-locked (OAuth Manus + MySQL/Drizzle pour l'auth agent, `invokeLLM` vers Forge/Manus, storage S3 proxy, heartbeat/cron, dataApi). Cette couche a été entièrement supprimée car :
- L'auth OAuth Manus n'était reliée à **aucune page réelle** du dashboard agent (code mort — `DashboardLayout.tsx`/`useAuth.ts` n'étaient importés nulle part).
- Le portail client avait déjà sa propre auth JWT indépendante (`customerAuth.ts`), non liée à Manus.
- `invokeLLM` a été remplacé par un appel direct à l'API Google Gemini (gratuite), avec la même interface de retour pour ne pas casser `ai.ts`.

Fichiers/dépendances supprimés : `server/_core/oauth.ts`, `sdk.ts`, `dataApi.ts`, `heartbeat.ts`, `storageProxy.ts`, `notification.ts`, `map.ts`, `imageGeneration.ts`, `voiceTranscription.ts`, `server/db.ts`, `server/storage.ts`, tout le dossier `drizzle/`, `vite-plugin-manus-runtime`, `drizzle-orm`/`drizzle-kit`/`mysql2`, `axios`, `jose`, `@aws-sdk/*`.

## Sécurité

- Rate limiting (`server/_core/rateLimit.ts`) : 10 tentatives / 15 min par IP sur `agentAuth.login` et `customerAuth.login`, appliqué via un middleware Express avant tRPC (tRPC batch les appels dans une seule requête, donc le matching se fait sur le chemin de l'URL — voir `pathIncludesProcedure`).
- En production, `app.set("trust proxy", 1)` est activé pour que le rate limiter voie la vraie IP client derrière un reverse proxy (Railway/Render/etc.).

## Prochaines pistes

- Tests côté client (aucun existant actuellement).
- Assigner les tickets à un agent précis (`assignedTo` existe dans le modèle mais n'est pas relié à l'agent connecté).
