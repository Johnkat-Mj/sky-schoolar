# Plan d'architecture cible

Date: 4 juillet 2026
Statut: version de cadrage initiale

Ce document fixe l'architecture cible de Sky Schoolar avant la conception fonctionnelle détaillée et la base de données. Il sert de référence pour la suite: description produit, features, modèle métier, schéma PostgreSQL, puis développement.

## 1. Vision technique

Sky Schoolar doit devenir une plateforme de gestion scolaire vendable aux écoles, avec trois surfaces principales:

1. **Web cloud/PWA**: application en ligne responsive, utilisable sur desktop, tablette et mobile.
2. **Desktop local**: application Tauri installable sur plusieurs PC d'une école.
3. **Serveur local école**: un PC peut jouer le rôle de serveur local avec PostgreSQL et service API local.

Le système doit supporter:

- multi-école;
- white-label;
- inscriptions et réinscriptions;
- finances scolaires;
- travail local en réseau LAN;
- synchronisation automatique ou manuelle avec le cloud;
- indicateurs de données non synchronisées;
- realtime cloud pour que les utilisateurs en ligne restent à jour.

## 2. Décisions retenues

| Sujet | Décision |
| --- | --- |
| Organisation | Monorepo |
| Langage principal | TypeScript partout autant que possible |
| Web | TanStack Start |
| Desktop | TauriJS + React |
| API principale | AdonisJS |
| Client API type-safe | Tuyau |
| Base de données | PostgreSQL |
| Realtime | WebSocket ou SSE, à préciser après prototype |
| Sync | Sync engine explicite, pas simple CRUD |
| Mobile native | Plus tard, après web/PWA et desktop |

## 3. Pourquoi TypeScript partout

Le projet démarre avec une petite équipe, probablement une seule personne au début. TypeScript partout réduit les ruptures mentales et les erreurs entre couches:

- types métier partagés;
- validations plus faciles à aligner;
- API consommée proprement par web et desktop;
- refactors plus sûrs;
- moins de duplication entre backend, front et desktop.

Laravel reste un excellent framework, mais pour ce contexte précis, AdonisJS est plus cohérent: il garde une structure backend sérieuse tout en restant dans l'écosystème TypeScript.

## 4. Monorepo cible

Structure proposée:

```text
sky-schoolar/
├─ apps/
│  ├─ api/                  # AdonisJS: API principale, auth, métier, sync
│  ├─ web/                  # TanStack Start: web cloud/PWA
│  ├─ desktop/              # Tauri + React: app locale
│  └─ local-server/         # Optionnel: packaging/service local si séparé
├─ packages/
│  ├─ ui/                   # Design system React partagé web/desktop
│  ├─ domain/               # Types métier, statuts, règles pures
│  ├─ api-client/           # Initialisation Tuyau + helpers API
│  ├─ sync-client/          # Outbox, pull/push, statut sync, conflits
│  ├─ validators/           # Validations partagées si utile
│  └─ config/               # tsconfig, eslint, conventions
├─ docs/
└─ infra/
   ├─ docker/
   ├─ postgres/
   ├─ deploy/
   └─ scripts/
```

Notes:

- `apps/api` reste la source de vérité métier côté serveur.
- `packages/domain` ne doit contenir que de la logique pure, sans accès DB.
- `packages/ui` évite de maintenir deux interfaces différentes pour web et desktop.
- `packages/sync-client` doit être pensé tôt, même s'il est minimal au départ.

## 5. Web cloud/PWA

Stack:

- TanStack Start;
- React;
- TanStack Router/Start;
- TanStack Query et possiblement TanStack DB;
- client API Tuyau;
- WebSocket/SSE pour realtime;
- PWA responsive.

Rôle:

- portail staff en ligne;
- formulaire public d'inscription;
- portail parent;
- dashboard et opérations cloud;
- interface mobile responsive avant mobile native.

Principes:

- le web consomme l'API Adonis via Tuyau;
- le web reçoit les changements realtime;
- le web affiche l'état de sync si une action est en attente;
- le web doit fonctionner correctement comme PWA, mais ne porte pas toute la complexité offline du desktop.

## 6. Desktop Tauri

Stack:

- TauriJS;
- React;
- packages UI/domain partagés;
- client API local ou cloud;
- sync-client.

Rôle:

- application installable sur les PC de l'école;
- travail possible même avec internet instable;
- encaissement local;
- impression/génération de reçus;
- accès aux données du serveur local;
- synchronisation avec le cloud selon mode choisi.

Le desktop doit pouvoir fonctionner dans deux configurations:

### 6.1 Mode client

Un PC desktop se connecte à un serveur local déjà configuré dans l'école.

Il utilise:

- l'adresse IP/nom réseau du serveur local;
- une authentification utilisateur;
- l'API locale;
- les mêmes données que les autres PC du LAN.

### 6.2 Mode serveur local

Un PC est configuré comme serveur local de l'école.

Il héberge:

- PostgreSQL local;
- service API local;
- service sync cloud;
- éventuellement stockage local des documents;
- éventuellement interface d'administration locale.

## 7. Architecture réseau local école

Architecture recommandée:

```text
Ecole / réseau local

┌─────────────────────────────┐
│ PC serveur local             │
│ - PostgreSQL local           │
│ - API locale Adonis/service  │
│ - Sync cloud                 │
│ - sauvegardes locales        │
└──────────────┬──────────────┘
               │ LAN
       ┌───────┼────────┐
       │       │        │
┌──────▼─┐ ┌───▼────┐ ┌─▼──────┐
│ PC 1   │ │ PC 2   │ │ PC 3   │
│ Tauri  │ │ Tauri  │ │ Tauri  │
│ client │ │ client │ │ client │
└────────┘ └────────┘ └────────┘
```

Les postes clients ne doivent pas parler directement à PostgreSQL si possible. Ils parlent à une API locale. C'est plus propre pour:

- permissions;
- audit;
- validation métier;
- sécurité;
- logs;
- sync;
- futures mises à jour.

## 8. Gestion des états

La gestion d'état doit être séparée par nature de donnée. Ne pas tout mettre dans un store global.

### 8.1 État serveur

Données venant de l'API:

- écoles;
- élèves;
- inscriptions;
- paiements;
- frais;
- comptes;
- utilisateurs;
- permissions.

Outils:

- TanStack Query pour fetch/cache/invalidation;
- Tuyau pour appels API type-safe;
- TanStack DB ou couche équivalente plus tard pour collections locales/live queries.

Règle: l'état serveur ne doit pas être dupliqué manuellement dans un store global sauf besoin offline/sync.

### 8.2 État local UI

État purement visuel:

- sidebar ouverte/fermée;
- filtres de table;
- panneau détail ouvert;
- modal active;
- ligne sélectionnée;
- préférences d'affichage.

Outils:

- state React local;
- search params quand l'état doit être partageable dans l'URL;
- petit store léger si nécessaire pour shell/layout.

Règle: garder cet état proche du composant sauf s'il pilote toute l'application.

### 8.3 État métier local-first

État qui peut exister avant confirmation serveur:

- paiement en attente de sync;
- inscription créée offline;
- document en attente d'upload;
- modification locale non envoyée;
- conflit à résoudre.

Outils:

- `packages/sync-client`;
- outbox locale;
- statuts `pending_sync`, `synced`, `sync_error`, `conflict`;
- stockage local côté desktop;
- éventuellement TanStack DB pour collections réactives côté web/desktop.

Règle: toute action critique doit avoir un statut de synchronisation visible ou consultable.

### 8.4 État de session et contexte actif

État transversal:

- utilisateur connecté;
- école active;
- rôle/permissions;
- mode cloud/local;
- serveur connecté;
- statut online/offline;
- dernière synchronisation.

Cet état peut être porté par un provider applicatif commun web/desktop, alimenté par l'API et le sync-client.

## 9. Routing web et desktop

Le routing doit être conçu pour partager le maximum entre web et desktop, sans oublier que le desktop n'a pas exactement les mêmes contraintes qu'un navigateur.

### 9.1 Web

TanStack Start gère:

- routes publiques;
- auth;
- dashboard staff;
- portail parent;
- formulaires publics;
- loaders/actions côté web;
- search params pour filtres et vues.

Exemples:

```text
/login
/schools/:schoolSlug
/schools/:schoolSlug/enroll
/app/:schoolSlug/dashboard
/app/:schoolSlug/students
/app/:schoolSlug/payments
/parent
```

Le web doit garder des URLs partageables pour les vues importantes.

### 9.2 Desktop

Le desktop peut réutiliser TanStack Router côté React, mais avec une stratégie adaptée:

- routes internes applicatives;
- pas de dépendance au domaine public;
- école active et serveur local dans le contexte, pas forcément dans l'URL;
- certaines pages desktop-only: connexion serveur local, statut sync, sauvegarde locale.

Exemples:

```text
/setup/local-server
/connect-server
/dashboard
/students
/payments
/sync
/settings/local
```

Dans Tauri, privilégier un routing en mémoire ou hash/history contrôlé selon le packaging. Le but est d'éviter les problèmes de refresh profond et de chemins servis par le système de fichiers.

### 9.3 Routes partagées

Les modules métier doivent être conçus comme routes partageables:

- dashboard;
- élèves;
- inscriptions;
- paiements;
- frais;
- caisse;
- rapports simples;
- paramètres école.

Différence: web utilise une base URL cloud, desktop utilise un contexte local/cloud.

### 9.4 Routes spécifiques

Web seulement:

- formulaire public d'inscription;
- landing/login domaine école;
- portail parent public;
- gestion domaine/white-label cloud.

Desktop seulement:

- assistant de connexion au serveur local;
- mode serveur local;
- sauvegarde/restauration;
- statut sync détaillé;
- configuration imprimante/reçus locaux.

## 10. API AdonisJS + Tuyau

AdonisJS sert de backend principal.

Responsabilités:

- auth staff/parent;
- multi-école;
- RBAC;
- modules métier;
- transactions financières;
- workflow inscription;
- API sync;
- audit;
- notifications;
- génération/gestion des reçus;
- endpoints realtime ou publication d'événements.

Tuyau sert à intégrer proprement le front:

- génération d'un client type-safe depuis les routes/controllers/validators;
- appels API typés côté TanStack Start;
- appels API typés côté Tauri/React;
- moins de DTO écrits deux fois;
- erreurs détectées à la compilation.

Important: Tuyau n'est pas le sync engine. C'est la couche API type-safe.

## 11. PostgreSQL

PostgreSQL est utilisé:

- côté cloud;
- côté serveur local desktop.

Règles:

- utiliser UUID/ULID pour les IDs;
- garder `school_id` sur toutes les tables métier;
- migrations versionnées;
- transactions strictes pour paiements, caisse, inscriptions, sync;
- audit systématique des actions sensibles;
- timestamps serveur;
- soft delete ou annulation logique pour les données financières.

Le modèle multi-tenant recommandé au début:

- une base cloud mutualisée;
- `school_id` partout;
- isolation par requêtes, politiques applicatives et tests.

La séparation par schéma ou base par école peut rester une option plus tard pour gros clients.

## 12. Sync engine

Le sync engine est une partie centrale du produit. Il ne doit pas être ajouté comme détail à la fin.

Objectifs:

- synchroniser cloud -> local;
- synchroniser local -> cloud;
- supporter sync automatique;
- supporter sync manuelle;
- afficher les données non synchronisées;
- gérer les erreurs;
- détecter les conflits;
- garder un audit.

Il faut distinguer trois couches:

1. **API type-safe**: Tuyau pour parler à Adonis.
2. **Realtime**: WebSocket/SSE pour pousser les changements validés.
3. **Local-first sync**: outbox, pull/push, cursors, conflits, statut.

## 13. Fonctionnement local-first

Principe général:

1. Le client garde une copie locale des données utiles.
2. L'interface lit cette copie locale.
3. L'utilisateur déclenche une action.
4. L'action est appliquée localement avec statut `pending_sync`.
5. Un événement est ajouté dans une `outbox`.
6. La sync envoie l'événement au serveur local ou cloud.
7. Le serveur valide, écrit en PostgreSQL, puis publie l'événement.
8. Les autres clients reçoivent l'événement et se mettent à jour.
9. Le client initial passe l'action à `synced`.
10. En cas d'erreur, l'action passe à `sync_error` ou `conflict`.

Exemple:

- un caissier crée un paiement;
- le paiement apparaît directement dans la liste;
- le statut indique `En attente de sync`;
- le serveur valide l'année, le frais, la caisse et le reçu;
- les autres utilisateurs voient le paiement;
- le statut devient `Synchronisé`.

## 14. Objets de synchronisation

Tables/concepts à prévoir:

- `devices`: appareils autorisés;
- `local_servers`: serveurs locaux d'école;
- `sync_events`: événements métier;
- `sync_batches`: lots envoyés/reçus;
- `sync_cursors`: position de lecture par appareil/serveur;
- `sync_conflicts`: conflits détectés;
- `sync_logs`: journal lisible des synchronisations.

Evénements métier typiques:

- `student.created`;
- `student.updated`;
- `enrollment.submitted`;
- `enrollment.validated`;
- `payment.created`;
- `payment.voided`;
- `receipt.generated`;
- `fee.assigned`;
- `school_year.closed`.

## 15. Sync automatique et manuelle

Chaque école ou utilisateur peut choisir selon le contexte.

### Mode automatique

- l'application synchronise dès que le réseau est disponible;
- les changements partent en arrière-plan;
- l'utilisateur voit un statut discret;
- idéal pour cloud et écoles avec internet stable.

### Mode manuel

- les changements restent localement;
- l'utilisateur clique sur "Synchroniser";
- un résumé peut être affiché avant envoi;
- utile si internet est instable, cher ou contrôlé.

Indicateurs à afficher:

- `Synchronisé`;
- `X changements en attente`;
- `Dernière sync: 04/07/2026 13:42`;
- `Erreur de sync`;
- `Conflit à résoudre`.

## 16. Realtime cloud

Pour la version web, l'objectif est que les utilisateurs connectés voient les changements importants rapidement.

Priorités realtime:

- paiements;
- caisse;
- inscriptions en attente;
- soldes élèves;
- notifications;
- statut de sync.

Options techniques:

- WebSocket;
- Server-Sent Events;
- polling intelligent pour vues moins critiques.

Décision à prendre après prototype: WebSocket ou SSE.

## 17. Finance et reçus offline

La finance impose des règles strictes:

- un paiement n'est jamais supprimé physiquement;
- une annulation crée un événement séparé;
- un paiement confirmé devient immutable, sauf annulation logique;
- chaque paiement garde `created_by`, `device_id`, `local_sequence`, `synced_at`;
- les reçus doivent rester uniques même offline.

Pour la numérotation des reçus offline, recommandation initiale:

- inclure école + serveur/appareil + séquence locale;
- exemple: `REC-2026-CSE-SRV1-000041`.

Cela évite les collisions sans attendre le cloud.

## 18. Modules sync prioritaires

Synchroniser en priorité:

- écoles et paramètres minimum;
- utilisateurs/roles nécessaires localement;
- années scolaires;
- sections, niveaux, classes, options;
- élèves;
- inscriptions;
- frais;
- paiements;
- comptes financiers;
- reçus;
- audit.

Reporter:

- analytics avancés;
- configuration white-label profonde;
- rapprochement bancaire avancé;
- imports massifs;
- rapports lourds.

## 19. Sécurité

Cloud:

- authentification centralisée;
- RBAC par école;
- audit;
- sauvegardes;
- chiffrement transport;
- monitoring;
- gestion sessions/tokens.

Desktop/local:

- autorisation des appareils;
- compte admin local initial;
- secret de connexion au serveur local;
- chiffrement des secrets;
- sauvegarde locale;
- journal d'audit hors ligne;
- procédure de restauration.

## 20. Roadmap technique

### Phase 1: fondation monorepo

- Créer monorepo.
- Créer `apps/api` avec AdonisJS.
- Configurer PostgreSQL.
- Créer `apps/web` avec TanStack Start.
- Créer `packages/ui`.
- Créer `packages/domain`.
- Installer/configurer Tuyau.

### Phase 2: MVP web cloud

- Auth staff.
- Multi-école.
- Structure académique RDC.
- Inscriptions.
- Frais.
- Paiements.
- Reçus.
- Formulaire public d'inscription.
- Portail parent minimal.
- Dashboard responsive/PWA.

### Phase 3: modèle sync

- Ajouter `devices`, `local_servers`, `sync_events`, `sync_batches`, `sync_cursors`.
- Ajouter outbox côté client.
- Ajouter push/pull sync côté API.
- Ajouter statuts `pending_sync`, `synced`, `sync_error`, `conflict`.
- Ajouter journal sync.

### Phase 4: desktop local

- Créer app Tauri.
- Connexion à API cloud.
- Connexion à serveur local.
- Mode serveur local.
- PostgreSQL local.
- Sync cloud/local.
- Statut online/offline/sync dans l'interface.

### Phase 5: realtime cloud

- Ajouter WebSocket ou SSE.
- Publier événements paiements/inscriptions/caisse.
- Mettre à jour les listes en live.
- Gérer présence minimale si nécessaire.

### Phase 6: durcissement

- Tests métier.
- Tests sync.
- Simulations coupure internet.
- Scénarios multi-PC.
- Sauvegarde/restauration.
- Monitoring cloud.

## 21. Points ouverts

- WebSocket ou SSE pour realtime?
- TanStack DB dès le MVP ou après stabilisation CRUD?
- Service local séparé ou API Adonis packagée/localisée?
- Installation automatique de PostgreSQL local ou assistant de configuration?
- Stratégie fichiers/documents entre local et cloud?
- Règles exactes de résolution des conflits?
- Niveau de white-label dans le MVP?

## 22. Position actuelle

La direction recommandée est:

- TypeScript partout;
- AdonisJS comme API principale;
- Tuyau pour l'intégration type-safe;
- TanStack Start pour web/PWA;
- Tauri + React pour desktop;
- PostgreSQL partout;
- sync engine pensé dès le départ;
- realtime ajouté progressivement sur les modules critiques.

Le prochain document doit décrire ce qu'on veut réaliser fonctionnellement: périmètre produit, modules, acteurs, workflows et features MVP. Ensuite seulement, on passera à la conception détaillée de la base de données.
