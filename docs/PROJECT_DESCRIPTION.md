# Sky Schoolar — Project Description

Sky Schoolar est une plateforme SaaS de gestion scolaire pensée d'abord pour les écoles de la RDC. Le produit vise à couvrir progressivement toute la gestion d'une école, mais le premier périmètre commercial se concentre sur deux piliers: **inscriptions** et **finances scolaires**.

L'objectif est de créer un logiciel vendable aux écoles, utilisable en cloud, en version desktop locale, et plus tard en application mobile native.

## Vision

Sky Schoolar doit permettre à une école de gérer ses élèves, inscriptions, frais, paiements et reçus de manière claire, fiable et adaptée au contexte local.

Le produit doit être:

- simple à vendre à une école;
- configurable par école;
- utilisable avec ou sans connexion stable;
- adapté aux structures scolaires RDC;
- professionnel visuellement;
- robuste sur les opérations financières;
- prêt pour le white-label.

## Publics visés

### Écoles

Les écoles utilisent Sky Schoolar pour:

- gérer leur structure académique;
- suivre les inscriptions et réinscriptions;
- enregistrer les paiements;
- imprimer les reçus;
- suivre les impayés;
- produire des rapports;
- gérer les parents/tuteurs.

### Administration scolaire

Les administrateurs, préfets, secrétaires, caissiers et comptables utilisent l'application au quotidien.

Le système doit donc être dense, rapide et orienté travail réel, pas une interface marketing.

### Parents et tuteurs

Les parents peuvent:

- remplir un formulaire public d'inscription;
- réinscrire un enfant via le portail parent ou via matricule;
- suivre une demande;
- consulter les soldes et reçus;
- demander une dérogation de paiement.

## Périmètre MVP

Le MVP doit couvrir:

- multi-école;
- structure académique RDC;
- élèves;
- inscriptions en ligne;
- réinscriptions;
- inscriptions spéciales/transfert externe;
- frais scolaires;
- paiements;
- caisse;
- reçus;
- impayés;
- parents/tuteurs;
- dérogations;
- rapports essentiels;
- paramètres école;
- synchronisation de base.

## Structure scolaire RDC

Le système doit supporter:

- Maternelle;
- Primaire;
- Secondaire;
- niveaux;
- classes;
- options/filières;
- années scolaires;
- progression d'une classe vers la suivante.

Les inscriptions doivent distinguer:

- **Inscription**: nouvel élève.
- **Réinscription**: enfant déjà connu par l'école.
- **Inscription spéciale**: enfant provenant d'une autre école externe à la plateforme.

## Plateformes prévues

### Web cloud/PWA

Application en ligne responsive, utilisable sur desktop, tablette et mobile.

Elle couvre:

- portail staff;
- formulaire public d'inscription;
- portail parent;
- dashboard;
- opérations cloud;
- expérience PWA mobile.

### Desktop local

Application Tauri + React installable sur plusieurs PC.

Une école peut configurer un PC comme serveur local avec PostgreSQL. Les autres PC se connectent à ce serveur local via le réseau interne.

Le desktop doit pouvoir fonctionner même si internet est instable, puis synchroniser les données avec le cloud automatiquement ou manuellement.

### Mobile native

Prévue plus tard, après validation du web/PWA et desktop.

La priorité mobile sera probablement:

- portail parent;
- notifications;
- consultation des reçus;
- inscriptions;
- suivi des soldes.

## Architecture technique cible

Le projet cible part sur un monorepo.

Stack prévue:

- **Front-end web**: TanStack Start
- **Desktop**: TauriJS + React
- **API**: AdonisJS
- **Client API type-safe**: Tuyau
- **Base de données**: PostgreSQL
- **UI**: React Aria + jk-ui
- **Sync**: sync engine explicite

Le choix TypeScript partout est volontaire: le projet commence avec une petite équipe, donc il faut réduire les frictions entre backend, frontend et desktop.

## Synchronisation

La synchronisation est un sujet central.

Le système doit supporter:

- données locales;
- actions en attente de sync;
- sync automatique;
- sync manuelle;
- indicateur `Synchronisé`;
- indicateur `X changements en attente`;
- erreurs de sync;
- conflits;
- realtime cloud pour les utilisateurs connectés.

Le sync engine doit gérer les événements métier, pas seulement du CRUD simple.

Exemples d'événements:

- `student.created`
- `enrollment.submitted`
- `payment.created`
- `payment.voided`
- `receipt.generated`
- `fee.assigned`

## UI et design

L'interface doit être construite comme un dashboard SaaS opérationnel:

- rail d'icônes global;
- sidebar contextuelle par module;
- table ou liste centrale;
- panneau détail à droite;
- actions rapides;
- modals et sheets;
- responsive mobile/PWA;
- état de synchronisation visible.

La première phase UI doit être réalisée avec données mockées, sans attendre l'API.

Le design fourni par Lovable servira de base visuelle, mais les composants doivent être remplacés par **jk-ui** plutôt que shadcn.

## White-label

Sky Schoolar doit pouvoir être configuré par école:

- logo;
- couleurs;
- nom;
- informations de contact;
- reçus;
- domaine ou sous-domaine;
- modules activés;
- éventuellement version dédiée pour certains clients.

La priorité reste de garder un noyau produit commun pour éviter de transformer chaque école en projet séparé.

## Principes produit

- Commencer simple, mais avec une architecture qui ne bloque pas la suite.
- Prioriser inscriptions et finances.
- Adapter le produit au terrain RDC.
- Ne jamais négliger la traçabilité financière.
- Garder les données isolées par école.
- Prévoir le offline et la sync dès le départ.
- Construire une UI complète avant de brancher l'API.
- Éviter les personnalisations client incontrôlées.

## Documents liés

- `docs/architecture/01-plan-architecture-cible.md`
- `docs/ui-implementation/01-brief-ui-complet.md`
- `docs/design-guides/dashboard-layout-guide.md`
- `docs/etude-prototype/00-index.md`
