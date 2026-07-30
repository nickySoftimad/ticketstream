# TicketStream - Brainstorming Design

## Trois approches stylistes

### 1. **Minimalist Zen**
Esthétique épurée et calme, inspirée des interfaces modernes de productivité. Utilise l'espace blanc généreusement, des transitions fluides et une hiérarchie claire.
**Probabilité:** 0.07

### 2. **Bold Tech Forward**
Design dynamique et énergique avec des gradients subtils, des formes géométriques et une typographie imposante. Accent sur l'innovation et la modernité.
**Probabilité:** 0.08

### 3. **Warm Professional**
Approche sophistiquée avec des teintes bleu ciel chaleureuses, des dégradés subtils et une ambiance accueillante. Équilibre entre professionnalisme et accessibilité.
**Probabilité:** 0.06

---

## Approche choisie : **Warm Professional**

### Design Movement
Inspiré du **Soft Modernism** — une fusion entre le design moderne épuré et les interfaces SaaS contemporaines avec une touche humaine et accueillante.

### Core Principles
1. **Clarté hiérarchique** — Les informations critiques (tickets, métriques) sont immédiatement visibles sans surcharge cognitive
2. **Fluidité interactive** — Les transitions et animations renforcent le flux de travail naturel
3. **Accessibilité émotionnelle** — Les couleurs chaudes et l'espacement généreux créent un environnement professionnel mais non intimidant
4. **Cohérence structurelle** — Un système de grille et d'espacement unifié garantit une expérience prévisible

### Color Philosophy
- **Primaire : Bleu Ciel** (`#0EA5E9` / `sky-500`) — Inspire la confiance, la clarté et la sérénité
- **Secondaire : Blanc/Gris clair** — Crée de l'espace et de la légèreté
- **Accent : Orange** (`#F97316` / `orange-500`) — Attire l'attention sur les actions critiques (urgence, CTA)
- **Neutres : Gris professionnel** — Pour le texte et les éléments secondaires

**Intention émotionnelle :** Professionnalisme accessible, moderne sans être froid, technologique mais humain.

### Layout Paradigm
- **Sidebar persistant** à gauche pour la navigation principale
- **Grille asymétrique** : 70% contenu principal / 30% panneaux latéraux (pour les détails de tickets)
- **Sections empilées verticalement** avec séparations douces (ombre légère, pas de bordures dures)
- **Cartes flottantes** pour les métriques du tableau de bord avec ombre subtile

### Signature Elements
1. **Gradient subtil bleu ciel → blanc** sur les en-têtes et cartes principales
2. **Badges circulaires avec icônes** pour les priorités (rouge/orange/jaune/vert)
3. **Ligne d'accent orange** sous les éléments actifs (onglets, boutons)

### Interaction Philosophy
- **Hover states** : Légère élévation (ombre augmente), fond légèrement teinté
- **Focus states** : Anneau bleu ciel subtil autour des éléments interactifs
- **Transitions** : 150-200ms ease-out pour les changements d'état
- **Feedback immédiat** : Les clics déclenchent une légère animation d'échelle (0.97)

### Animation
- **Entrée des cartes** : Fade-in + slide-up (200ms)
- **Changement d'onglet** : Transition fluide du contenu (150ms)
- **Notifications/Toasts** : Slide-in depuis le haut-droit (200ms)
- **Hover sur les tickets** : Légère élévation + changement de couleur de fond
- **Respecter** `prefers-reduced-motion` pour l'accessibilité

### Typography System
- **Display (Titres)** : `Geist` ou `Inter` Bold (700) — 32px pour les en-têtes principaux
- **Heading (Sous-titres)** : `Inter` SemiBold (600) — 18px pour les sections
- **Body (Texte courant)** : `Inter` Regular (400) — 14px pour le contenu
- **Small (Étiquettes)** : `Inter` Medium (500) — 12px pour les badges et labels
- **Hiérarchie** : Utiliser le poids et la taille plutôt que la couleur seule

### Brand Essence
**Positioning :** TicketStream est la plateforme SaaS qui transforme le chaos du support client en flux de travail fluide et transparent.
**Personality :** Fiable, moderne, accessible, efficace.

### Brand Voice
- **Tone :** Professionnel mais approachable, clair et direct
- **Exemples de microcopy :**
  - ✅ "Répondre rapidement" (au lieu de "Cliquez ici")
  - ✅ "Aucun ticket urgent pour le moment" (au lieu de "Pas de données")

### Wordmark & Logo
Un symbole graphique : **Flux stylisé** — trois lignes courbes entrecroisées formant un flux de données, avec un point de départ et une flèche, symbolisant le mouvement des tickets à travers le système. Couleur : **Bleu ciel** avec accent orange sur la flèche.

### Signature Brand Color
**Bleu Ciel** (`#0EA5E9`) — Couleur primaire distinctive, utilisée pour les boutons principaux, les liens actifs et les éléments clés du tableau de bord.

---

## Directives d'implémentation
- Utiliser TailwindCSS avec les couleurs personnalisées (sky, orange, gray)
- Appliquer des ombres douces (`shadow-sm`, `shadow-md`) plutôt que des bordures
- Espacement généreux (16px, 24px, 32px) pour la respiration visuelle
- Composants shadcn/ui pour la cohérence et l'accessibilité
- Polices Google : Geist (ou Inter) pour la typographie
